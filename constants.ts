import { Post, Event, User } from './types';

export const MOCK_USER: User = {
  id: 'u1',
  name: 'Alex Rivera',
  avatar: 'https://picsum.photos/id/64/200/200',
  major: 'Computer Science',
  bio: 'Junior CS major interested in AI and Web Dev. Always looking for hackathon teammates!',
  email: 'alex.r@campus.edu',
  role: 'student'
};

export const INITIAL_POSTS: Post[] = [];

export const INITIAL_EVENTS: Event[] = [];
