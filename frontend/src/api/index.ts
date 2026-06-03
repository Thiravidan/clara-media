import api from './client';
import type { User, Post, Comment, Message, Notification } from '../types';

export const authApi = {
  register: (data: Record<string, string>) => api.post('/auth/register', data).then((r) => r.data),
  login:    (data: Record<string, string>) => api.post('/auth/login',    data).then((r) => r.data),
  logout:   ()                             => api.post('/auth/logout').then((r) => r.data),
  me:       ()                             => api.get('/users/me').then((r) => r.data.user as User),
  forgot:   (data: Record<string, string>) => api.post('/auth/forgot-password', data).then((r) => r.data),
  reset:    (data: Record<string, string>) => api.post('/auth/reset-password',  data).then((r) => r.data),
};

export const userApi = {
  search: (q: string)                          => api.get('/users', { params: { q } }).then((r) => r.data.users as User[]),
  get:    (id: string)                         => api.get(`/users/${id}`).then((r) => r.data.user as User),
  update: (id: string, data: Partial<User>)    => api.put(`/users/${id}`, data).then((r) => r.data.user as User),
  followers: (id: string)                      => api.get(`/followers/${id}`).then((r) => r.data.followers as User[]),
  following: (id: string)                      => api.get(`/following/${id}`).then((r) => r.data.following as User[]),
  follow:    (userId: string)                  => api.post('/follow', { userId }).then((r) => r.data),
};

export const postApi = {
  feed:     (cursor?: string)                         => api.get('/posts', { params: { cursor, take: 10 } }).then((r) => r.data),
  trending: ()                                        => api.get('/posts/trending').then((r) => r.data.posts as Post[]),
  byUser:   (id: string)                              => api.get(`/posts/user/${id}`).then((r) => r.data.posts as Post[]),
  search:   (q: string)                               => api.get('/posts/search', { params: { q } }).then((r) => r.data.posts as Post[]),
  create:   (data: Partial<Post>)                     => api.post('/posts', data).then((r) => r.data.post as Post),
  update:   (id: string, d: Partial<Post>)            => api.put(`/posts/${id}`, d).then((r) => r.data.post as Post),
  remove:   (id: string)                              => api.delete(`/posts/${id}`).then((r) => r.data),
};

export const socialApi = {
  like:        (postId: string)                            => api.post('/likes', { postId }).then((r) => r.data),
  comments:    (postId: string)                            => api.get(`/comments/${postId}`).then((r) => r.data.comments as Comment[]),
  addComment:  (data: { postId: string; content: string }) => api.post('/comments', data).then((r) => r.data.comment as Comment),
  delComment:  (id: string)                                => api.delete(`/comments/${id}`).then((r) => r.data),
};

export const messageApi = {
  inbox:        ()               => api.get('/messages').then((r) => r.data.messages as Message[]),
  conversation: (userId: string) => api.get(`/messages/${userId}`).then((r) => r.data.messages as Message[]),
  send:         (data: { receiverId: string; message: string }) => api.post('/messages', data).then((r) => r.data.message as Message),
};

export const notificationApi = {
  list:     () => api.get('/notifications').then((r) => r.data.notifications as Notification[]),
  markRead: () => api.post('/notifications/read').then((r) => r.data),
};

export const uploadApi = {
  image: (file: File): Promise<string> => {
    const fd = new FormData();
    fd.append('file', file);
    return api.post('/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data.url as string);
  },
};
