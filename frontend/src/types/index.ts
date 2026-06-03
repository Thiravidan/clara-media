export interface User {
  id: string;
  username: string;
  fullName: string;
  email: string;
  bio?: string | null;
  headline?: string | null;
  profileImage?: string | null;
  coverImage?: string | null;
  location?: string | null;
  website?: string | null;
  github?: string | null;
  linkedin?: string | null;
  isVerified?: boolean;
  createdAt?: string;
  _count?: {
    posts: number;
    followers: number;
    following: number;
  };
}

export interface Post {
  id: string;
  content: string;
  imageUrl?: string | null;
  likesCount: number;
  commentsCount: number;
  createdAt: string;
  userId: string;
  user: Pick<User, 'id' | 'username' | 'fullName' | 'profileImage' | 'headline'>;
  __liked?: boolean;
}

export interface Comment {
  id: string;
  content: string;
  createdAt: string;
  userId: string;
  postId: string;
  user: Pick<User, 'id' | 'username' | 'fullName' | 'profileImage'>;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  sender?: Pick<User, 'id' | 'fullName' | 'username' | 'profileImage'>;
  receiver?: Pick<User, 'id' | 'fullName' | 'username' | 'profileImage'>;
}

export interface Notification {
  id: string;
  type: string;
  referenceId?: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  accessToken: string | null;
}
