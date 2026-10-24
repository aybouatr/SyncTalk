#!/usr/bin/env python3
"""Exercise real Google validation with fixture keys in the test-only host and disposable databases."""
import argparse
import base64
from concurrent.futures import ThreadPoolExecutor
import json
import os
from pathlib import Path
import socket
import subprocess
import tempfile
import time
import urllib.error
import urllib.request
import uuid

ROOT = Path(__file__).resolve().parents[1]
AUTH = ROOT / "Auth-Service"
PROFILE = ROOT / "UserManagement-Service"
CLIENT_ID = "integration-test.apps.googleusercontent.com"


def request(base, path, body=None, headers=None, method=None):
    data = None if body is None else json.dumps(body).encode()
    req = urllib.request.Request(base + path, data=data,
        headers={"Content-Type": "application/json", **(headers or {})}, method=method)
    try:
        response = urllib.request.urlopen(req, timeout=15)
    except urllib.error.HTTPError as error:
        response = error
    with response:
        data = response.read()
        try:
            body = json.loads(data) if data else None
        except json.JSONDecodeError:
            body = data.decode()
        return response.status, body, response.headers


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--artifacts", type=Path, required=True)
    parser.add_argument("--dotnet", default="dotnet")
    args = parser.parse_args()
    pg = {**os.environ, "PGHOST": os.getenv("PGHOST", "127.0.0.1"), "PGPORT": os.getenv("PGPORT", "5433"),
          "PGUSER": os.getenv("PGUSER", "postgres"), "PGPASSWORD": os.getenv("PGPASSWORD", "postgres")}
    suffix = uuid.uuid4().hex[:10]
    auth_db, profile_db = "google_auth_" + suffix, "google_profile_" + suffix
    databases, processes, logs = [], [], []

    def sql(database, query=None, file=None):
        cmd = ["psql", "-X", "-w", "-v", "ON_ERROR_STOP=1", "-At", "-d", database]
        cmd += ["-f", str(file)] if file else ["-c", query]
        return subprocess.check_output(cmd, env=pg, stderr=subprocess.STDOUT, text=True).strip()

    def connection(database):
        return (f"Host={pg['PGHOST']};Port={pg['PGPORT']};Database={database};"
                f"Username={pg['PGUSER']};Password={pg['PGPASSWORD']}")

    try:
        for database in (auth_db, profile_db):
            sql("postgres", f"CREATE DATABASE {database}")
            databases.append(database)
        sql(auth_db, file=AUTH / "database/auth.sql")
        sql(auth_db, file=AUTH / "database/auth-google.sql")
        sql(profile_db, file=PROFILE / "database/init.sql")
        sql(profile_db, file=PROFILE / "database/seed.sql")
        assert sql(auth_db, "SELECT count(*) FROM information_schema.tables WHERE table_schema='public'") == "2"

        with tempfile.TemporaryDirectory(prefix="google-auth-test-") as temporary:
            directory = Path(temporary)

            def key_pair(name):
                private, public = directory / (name + ".pem"), directory / (name + ".pub.pem")
                subprocess.run(["openssl", "genpkey", "-algorithm", "RSA", "-pkeyopt", "rsa_keygen_bits:2048",
                                "-out", str(private)], check=True, capture_output=True)
                subprocess.run(["openssl", "pkey", "-in", str(private), "-pubout", "-out", str(public)],
                               check=True, capture_output=True)
                return private, public

            auth_private, auth_public = key_pair("auth")
            google_private, google_public = key_pair("google-fixture")

            def google_token(subject="google-new", email="new@example.com", overrides=None, key=google_private):
                def encode(value):
                    return base64.urlsafe_b64encode(json.dumps(value).encode()).rstrip(b"=")
                now = int(time.time())
                claims = {"iss": "https://accounts.google.com", "aud": CLIENT_ID, "sub": subject,
                          "email": email, "email_verified": True, "name": "Google Student", "iat": now - 1,
                          "exp": now + 300}
                for field, value in (overrides or {}).items():
                    if value is None:
                        claims.pop(field, None)
                    else:
                        claims[field] = value
                message = encode({"alg": "RS256", "typ": "JWT"}) + b"." + encode(claims)
                signature = subprocess.run(["openssl", "dgst", "-sha256", "-sign", str(key)],
                                           input=message, check=True, capture_output=True).stdout
                return (message + b"." + base64.urlsafe_b64encode(signature).rstrip(b"=")).decode()

            def launch(project, settings, service_root, fixture=False):
                with socket.socket() as sock:
                    sock.bind(("127.0.0.1", 0))
                    port = sock.getsockname()[1]
                base = f"http://127.0.0.1:{port}"
                dll = args.artifacts.resolve() / "bin" / project / "debug" / (project + ".dll")
                assert dll.exists(), f"Build the solution and test host first: {dll}"
                log = open(directory / f"{project}-{len(processes)}.log", "w+")
                logs.append(log)
                command = [args.dotnet, str(dll)] + ([str(google_public)] if fixture else [])
                process = subprocess.Popen(command, cwd=service_root, stdout=log, stderr=log,
                    env={**os.environ, "ASPNETCORE_ENVIRONMENT": "Development", "ASPNETCORE_URLS": base,
                         "RateLimiting__AuthPermitLimit": "1000", **settings})
                processes.append(process)
                for _ in range(100):
                    if process.poll() is not None:
                        log.seek(0)
                        raise AssertionError(log.read())
                    try:
                        status, _, _ = request(base, "/swagger/v1/swagger.json")
                        if status == 200:
                            return base
                    except (OSError, urllib.error.URLError):
                        pass
                    time.sleep(0.1)
                raise AssertionError(project + " did not start")

            profile = launch("UserProfileService.Api", {"ConnectionStrings__DefaultConnection": connection(profile_db),
                "Jwt__PublicKeyPath": str(auth_public)}, PROFILE / "UserProfileService.Api")
            settings = {"ConnectionStrings__AuthConnection": connection(auth_db), "Jwt__PrivateKeyPath": str(auth_private),
                "Jwt__PublicKeyPath": str(auth_public), "Google__ClientId": CLIENT_ID, "UserProfileService__BaseUrl": profile}
            auth = launch("GoogleAuthTestHost", settings, AUTH / "AuthService.Api", fixture=True)

            def call(path, body=None, expected=200, headers=None, method=None, base=auth):
                status, result, response_headers = request(base, path, body, headers, method)
                assert status == expected, (path, expected, status, result)
                return result, response_headers

            login = "/api/auth/LoginWithGoogle"
            signup = "/api/auth/RegisterWithGoogle"
            link = "/api/auth/LinkGoogle"
            for body in ({}, {"token": ""}, {"token": " "}, {"token": None}, {"token": "a" * 10001}):
                call(login, body, 400)
            call(login, {"token": "invalid-token"}, 401)
            for overrides in ({"aud": "another-app.apps.googleusercontent.com"}, {"aud": None},
                    {"iss": "https://attacker.example"}, {"exp": int(time.time()) - 60},
                    {"email_verified": False}, {"email_verified": None}, {"sub": ""}, {"email": ""}):
                call(login, {"token": google_token(overrides=overrides)}, 401)
            call(login, {"token": google_token(key=auth_private)}, 401)
            print("PASS: missing/malformed tokens, signature, audience, issuer, expiry, verified email and subject validation")

            fields = {"firstName": "Google", "lastName": "Student", "dateOfBirth": "2000-01-01",
                      "nativeLanguage": "English", "targetLanguage": "French", "levelTargetLanguage": "Intermediate",
                      "nationality": "France", "phoneNumber": "+212600000001", "interest": 1,
                      "pathToProfileImage": "", "preferredTopicsToDiscuss": "Languages"}
            password_account = {"email": "password@example.com", "password": "password-for-test", **fields}
            registered, _ = call("/api/auth/register", password_account, 201)
            password_tokens, _ = call("/api/auth/login", {"email": password_account["email"], "password": password_account["password"]})
            local_bearer = {"Authorization": "Bearer " + password_tokens["accessToken"]}
            existing_token = google_token("google-existing", password_account["email"])
            response, _ = call(login, {"token": existing_token})
            assert response["requiresAccountLink"] and not response["isNewUser"] and response["accessToken"] is None
            call(signup, {"token": existing_token, **fields}, 409)
            call(link, {"token": existing_token}, 401)
            call(link, {"token": google_token("wrong-email", "someoneelse@example.com")}, 409, local_bearer)
            call(link, {"token": existing_token}, 204, local_bearer)
            call(link, {"token": existing_token}, 204, local_bearer)
            assert sql(auth_db, f"SELECT google_subject FROM auth_student WHERE id={registered['id']}") == "google-existing"
            linked_tokens, _ = call(login, {"token": existing_token})
            assert linked_tokens["accessToken"] and not linked_tokens["requiresAccountLink"]
            call(link, {"token": google_token("replacement-subject", password_account["email"])}, 409, local_bearer)
            changed_email, _ = call(login, {"token": google_token("google-existing", "changed@example.com")})
            assert changed_email["accessToken"] and changed_email["email"] == password_account["email"]
            print("PASS: existing accounts require authenticated linking; Google subject is stable across email changes")

            new_token = google_token()
            response, _ = call(login, {"token": new_token})
            assert response["isNewUser"] and not response["requiresAccountLink"] and response["accessToken"] is None
            new_user, _ = call(signup, {"token": new_token, "email": "spoofed@example.com", "password": "client-password", **fields}, 201)
            assert new_user["id"] != new_user["profileId"]
            assert sql(auth_db, f"SELECT registration_completed AND fk_refresh_token IS NULL FROM auth_student WHERE id={new_user['id']}") == "t"
            assert sql(auth_db, f"SELECT gmail FROM auth_student WHERE id={new_user['id']}") == "new@example.com"
            assert sql(profile_db, f"SELECT auth_student_id FROM student WHERE id={new_user['profileId']}") == str(new_user["id"])
            call("/api/auth/login", {"email": "new@example.com", "password": "client-password"}, 401)
            call(signup, {"token": new_token, **fields}, 409)
            tokens, _ = call(login, {"token": new_token})
            bearer = {"Authorization": "Bearer " + tokens["accessToken"]}
            _, verified_headers = call("/internal/verify", headers=bearer, expected=204)
            assert verified_headers["X-Auth-User-Id"] == str(new_user["id"])
            refreshed, _ = call("/api/auth/refresh", {"email": "new@example.com", "refreshToken": tokens["refreshToken"]})
            call("/api/auth/refresh", {"email": "new@example.com", "refreshToken": tokens["refreshToken"]}, 401)
            call("/api/auth/logout", {"email": "new@example.com", "refreshToken": refreshed["refreshToken"]}, 204)
            call("/api/auth/refresh", {"email": "new@example.com", "refreshToken": refreshed["refreshToken"]}, 401)
            call(link, {"token": existing_token}, 409, bearer)
            print("PASS: Google signup saves both databases, ignores supplied identity/password, and issues usable rotating tokens")

            concurrent_token = google_token("google-concurrent", "concurrent@example.com")
            with ThreadPoolExecutor(max_workers=2) as pool:
                responses = list(pool.map(lambda _: request(auth, signup, {"token": concurrent_token, **fields}), range(2)))
            assert sorted(item[0] for item in responses) == [201, 409], responses
            assert sql(auth_db, "SELECT count(*) FROM auth_student WHERE google_subject='google-concurrent'") == "1"

            outage = launch("GoogleAuthTestHost", {**settings, "UserProfileService__BaseUrl": "http://127.0.0.1:1"},
                            AUTH / "AuthService.Api", fixture=True)
            pending_token = google_token("google-pending", "pending@example.com")
            call(signup, {"token": pending_token, **fields}, 503, base=outage)
            pending_id = sql(auth_db, "SELECT id FROM auth_student WHERE google_subject='google-pending'")
            response, _ = call(login, {"token": pending_token})
            assert response["isNewUser"] and response["accessToken"] is None
            completed, _ = call(signup, {"token": pending_token, **fields}, 201)
            assert str(completed["id"]) == pending_id

            sql(auth_db, """CREATE FUNCTION fail_google_completion() RETURNS trigger LANGUAGE plpgsql AS $$
                BEGIN IF NEW.google_subject='google-uncertain' AND NEW.registration_completed THEN
                RAISE EXCEPTION 'Test completion failure'; END IF; RETURN NEW; END $$;
                CREATE TRIGGER fail_google_completion BEFORE UPDATE OF registration_completed ON auth_student
                FOR EACH ROW EXECUTE FUNCTION fail_google_completion();""")
            uncertain_token = google_token("google-uncertain", "uncertain@example.com")
            call(signup, {"token": uncertain_token, **fields}, 503)
            uncertain_id = sql(auth_db, "SELECT id FROM auth_student WHERE google_subject='google-uncertain'")
            profile_id = sql(profile_db, f"SELECT id FROM student WHERE auth_student_id={uncertain_id}")
            assert profile_id
            sql(auth_db, "DROP TRIGGER fail_google_completion ON auth_student; DROP FUNCTION fail_google_completion();")
            completed, _ = call(signup, {"token": uncertain_token, **fields}, 201)
            assert str(completed["id"]) == uncertain_id and str(completed["profileId"]) == profile_id
            print("PASS: concurrent Google signup, pending account protection, outage recovery and uncertain completion recovery")

            disabled = launch("GoogleAuthTestHost", {**settings, "Google__ClientId": ""}, AUTH / "AuthService.Api", fixture=True)
            call(login, {"token": new_token}, 503, base=disabled)
            call("/api/auth/login", {"email": password_account["email"], "password": password_account["password"]}, base=disabled)
            print("PASS: missing Google Client ID fails closed while password login remains available")
    finally:
        for process in processes:
            process.terminate()
        for process in processes:
            try:
                process.wait(timeout=10)
            except subprocess.TimeoutExpired:
                process.kill()
                process.wait()
        for log in logs:
            log.close()
        for database in reversed(databases):
            sql("postgres", f"DROP DATABASE {database} WITH (FORCE)")


if __name__ == "__main__":
    main()
