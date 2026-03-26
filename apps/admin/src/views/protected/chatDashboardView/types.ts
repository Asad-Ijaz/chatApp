export interface Contact {
  _id?: string;
  id: number;
  name: string;
  lastMessage: string;
  time: string;
  unread: number;
  online: boolean;
  image: string;
  role: string;
  email: string;
  phone: string;
}

export interface Message {
  _id?: string;
  id?: string | number;
  text?: string;
  type?: "text" | "image" | "file" | "video" | "audio";
  url?: string;
  fileUrl?: string;
  sender?: "me" | "other";
  senderId?: string;
  time?: string;
  createdAt?: string;
  status?: "sent" | "delivered" | "read";
  date?: string;
}
