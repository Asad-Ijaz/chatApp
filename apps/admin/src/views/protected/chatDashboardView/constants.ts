import { Contact, Message } from "./types";

export const contacts: Contact[] = [
  { 
    id: 1, 
    name: "Dr. Sarah Smith", 
    lastMessage: "Reviewing the biomarker results now.", 
    time: "10:30 AM", 
    unread: 2, 
    online: true, 
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah",
    role: "Lead Oncology Specialist",
    email: "sarah.smith@oncology.com",
    phone: "+1 (555) 123-4567"
  },
  { 
    id: 2, 
    name: "John Doe", 
    lastMessage: "Thank you for the detailed update.", 
    time: "Yesterday", 
    unread: 0, 
    online: false, 
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=John",
    role: "Patient #442",
    email: "john.doe@email.com",
    phone: "+1 (555) 987-6543"
  },
  { 
    id: 3, 
    name: "Clinical Research Team", 
    lastMessage: "The trial data has been synchronized.", 
    time: "2:15 PM", 
    unread: 0, 
    online: true, 
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Team",
    role: "Group Chat",
    email: "research@oncology.com",
    phone: "Group"
  },
  { 
    id: 4, 
    name: "Emma Wilson", 
    lastMessage: "Can we schedule a pathology review?", 
    time: "3 days ago", 
    unread: 0, 
    online: false, 
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Emma",
    role: "Pathologist",
    email: "e.wilson@hospital.org",
    phone: "+1 (555) 444-5555"
  }
];

export const initialMessages: Message[] = [
  { id: 1, text: "Hello Dr., hope you're having a good day!", sender: "other", time: "09:00 AM", status: "read", date: "Today" },
  { id: 2, text: "I've reviewed the latest lab results for Patient #442.", sender: "me", time: "09:05 AM", status: "read", date: "Today" },
  { id: 3, text: "Great, what are your thoughts on the biomarkers?", sender: "other", time: "09:10 AM", status: "read", date: "Today" },
  { id: 4, text: "They look promising, but we should monitor the toxicity levels closely.", sender: "me", time: "09:15 AM", status: "read", date: "Today" },
  { id: 5, text: "Agreed. Let's discuss this in the afternoon session.", sender: "other", time: "09:20 AM", status: "read", date: "Today" },
  { id: 6, type: "image", url: "https://images.unsplash.com/photo-1576091160550-217359f47f60?w=400&auto=format&fit=crop&q=60", sender: "other", time: "09:25 AM", status: "read", date: "Today" },
  { id: 7, text: "Uploaded the preliminary pathology scan for your reference.", sender: "other", time: "09:26 AM", status: "read", date: "Today" },
];
