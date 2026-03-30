
export type NotificationType =
  | 'promotion'
  | 'order_status'
  | 'payment'
  | 'system'
  | 'subscription'
  | 'general'
  | 'alert'
  // Social media specific notification types
  | 'post_like'
  | 'send_gift'
  | 'post_comment'
  | 'comment_reply'
  | 'new_follower'
  | 'mention'
  | 'message'
  | 'friend_request'
  | 'accept_request'
  | 'post_share';

export interface Tnotification {
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  data?: Record<string, unknown>;
  navigateTo: string;
  read: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

// Interface for notification creation
export interface CreateNotificationDto {
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  data?: Record<string, any>;
}

// Interface for notification update
export interface UpdateNotificationDto {
  read?: boolean;
}