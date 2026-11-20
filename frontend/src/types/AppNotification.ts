export type NotificationType =
  | 'partnerWannaSchedulePractice'
  | 'scheduledPracticeAccepted'
  | 'scheduledPracticeDeclined'
  | 'partnerWannaPracticeNow'
  | 'partnerCancledPractice'
  | 'practiceNowAccepted'
  | 'sessionReminder'
  | 'sessionReady'
  | 'sessionMissed'
  | 'CallAccepted'
  | 'CallDeclined'

export interface AppNotification {
  id?: number
  user_id: number
  type: NotificationType
  title: string
  description: string
  created_at: string
  read: boolean
  callerId?: number | null
  roomId?: string | null
  session_id?: string | null
}