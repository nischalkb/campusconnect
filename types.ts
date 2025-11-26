
export interface User {
  id: string;
  name: string;
  avatar: string;
  major?: string;
  bio?: string;
  email: string;
  role: 'student' | 'admin';
  views?: number;
  section?: string;
  classYear?: string;
}

export interface Comment {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  content: string;
  timestamp: string;
}

export interface Post {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  userMajor: string;
  content: string;
  timestamp: string;
  likes: string[]; // Array of User IDs who liked the post
  comments: Comment[];
  tags: string[];
  image?: string;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  location: string;
  organizer: string;
  attendees: string[]; // User IDs
  image: string;
  category: 'academic' | 'social' | 'sports' | 'career';
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  isThinking?: boolean;
  groundingSources?: Array<{
    title: string;
    url: string;
  }>;
}

export type ViewState = 'feed' | 'events' | 'profile' | 'auth' | 'analyze';

export enum AI_MODE {
  CHAT_PRO = 'CHAT_PRO',
  WEB_SEARCH = 'WEB_SEARCH'
}
