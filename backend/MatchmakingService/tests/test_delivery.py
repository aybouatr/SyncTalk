"""Regression checks for failed delivery, retries and duplicate submissions."""
import unittest
from io import BytesIO
from urllib.error import HTTPError
from unittest.mock import patch
from uuid import uuid4

from fastapi import HTTPException
import main
import signaling
from sessions import MatchSession, MatchmakingService
from store import MemoryMatchStore


class DeliveryTests(unittest.TestCase):
    def setUp(self):
        main.store = MemoryMatchStore()
        main.service = MatchmakingService(main.store)
        self.first = main.MatchRequest(student_id=1, target_language='English', level_rank=2)
        self.second = main.MatchRequest(student_id=2, target_language='English', level_rank=2)
        self.assertEqual(main.create_match(self.first), {'status': 'waiting'})

    def test_offline_releases_both_students(self):
        with patch('main.notify_match', side_effect=signaling.SignalingOffline()):
            with self.assertRaises(HTTPException) as caught:
                main.create_match(self.second)
        self.assertEqual(caught.exception.status_code, 409)
        self.assertEqual(main.store.active, {})
        self.assertEqual(main.store.sessions, {})
        self.assertEqual(main.create_match(self.first), {'status': 'waiting'})
        with patch('main.notify_match'):
            self.assertEqual(main.create_match(self.second), {'status': 'matched'})

    def test_uncertain_delivery_retries_same_session(self):
        with patch('main.notify_match', side_effect=signaling.SignalingError()):
            with self.assertRaises(HTTPException) as caught:
                main.create_match(self.second)
        self.assertEqual(caught.exception.status_code, 503)
        session = main.store.active_session(1)
        self.assertEqual(main.match_status(1), {'status': 'pending'})
        self.assertEqual(main.get_session(session.session_id), {'status': 'pending'})
        with patch('main.notify_match') as send:
            self.assertEqual(main.create_match(self.second), {'status': 'matched'})
            send.assert_called_once_with(session)
            main.create_match(self.first)
            send.assert_called_once()
        self.assertEqual(main.store.active_session(1).session_id, session.session_id)
        main.end_session(session.session_id, main.StudentRequest(student_id=1))
        self.assertEqual(main.store.ready, set())

    def test_concurrent_retries_only_deliver_once_after_acknowledgement(self):
        from concurrent.futures import ThreadPoolExecutor
        with patch('main.notify_match', side_effect=signaling.SignalingError()):
            with self.assertRaises(HTTPException):
                main.create_match(self.second)
        with patch('main.notify_match') as send:
            with ThreadPoolExecutor(max_workers=4) as pool:
                results = list(pool.map(main.create_match, [self.first, self.second] * 4))
            self.assertTrue(all(result == {'status': 'matched'} for result in results))
            send.assert_called_once()

    def test_http_409_is_an_offline_rejection(self):
        error = HTTPError('http://signaling', 409, 'Conflict', {}, BytesIO())
        with patch('signaling.urlopen', side_effect=error):
            with self.assertRaises(signaling.SignalingOffline):
                signaling.notify_match(MatchSession(uuid4(), (1, 2)))

    def test_http_failure_and_timeout_are_uncertain(self):
        session = MatchSession(uuid4(), (1, 2))
        for error in [HTTPError('http://signaling', 500, 'Error', {}, BytesIO()), TimeoutError()]:
            with self.subTest(error=type(error).__name__):
                with patch('signaling.urlopen', side_effect=error):
                    with self.assertRaises(signaling.SignalingError) as caught:
                        signaling.notify_match(session)
                self.assertNotIsInstance(caught.exception, signaling.SignalingOffline)


if __name__ == '__main__':
    unittest.main()
