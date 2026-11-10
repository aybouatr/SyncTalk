export type NotificationType =
  | 'partnerWannaSchedulePractice'
  | 'partnerWannaPracticeNow'
  | 'sessionReminder'

export type AppNotification = {
  id: number
  type: NotificationType
  title: string
  description: string
  time: string
  read: boolean
  caller?: { id: number; name: string; avatarUrl?: string }
}