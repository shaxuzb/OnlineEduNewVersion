export interface ChatMessage {
  id: number;
  text: string;
  senderType: 0 | 1;
  createdAt: Date;
  isRead: boolean;
  isSent: boolean; // true if sent by user, false if received
}
