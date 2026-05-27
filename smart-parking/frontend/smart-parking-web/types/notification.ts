export type NotificationType =
  | "RESERVATION_CREATED"
  | "RESERVATION_EXPIRING"
  | "RESERVATION_CANCELLED"
  | "TICKET_OPENED"
  | "TICKET_UPDATED"
  | "TICKET_RESOLVED"
  | "SYSTEM"
  | "SPOT_AVAILABLE"   // driver: a spot opened in a previously full park
  | "SENSOR_OFFLINE";  // manager: a sensor stopped sending data

export interface AppNotification {
  id: number;
  type: NotificationType;
  message: string;
  isRead: boolean;
  createdAt: string;
}
