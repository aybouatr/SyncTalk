export type NotificationType =
  | 'partnerWannaSchedulePractice'
  | 'partnerWannaPracticeNow'
  | 'sessionReminder'
  | 'CallAccepted'
  | 'CallDeclined'

export type AppNotification = {
  id: number
  userId: number
  type: NotificationType
  title: string
  description: string
  read: boolean
  callerId?: number
  createdAt: string
  roomId?: string
}