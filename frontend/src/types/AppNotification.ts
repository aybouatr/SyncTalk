export type NotificationType =
  | 'partnerWannaSchedulePractice'
  | 'partnerWannaPracticeNow'
  | 'sessionReminder'

export type AppNotification = {
  id: number
  userId: number
  type: NotificationType
  title: string
  description: string
  read: boolean
  callerId?: number
  createdAt: string
}