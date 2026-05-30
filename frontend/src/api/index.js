import api from './client';

export const authApi = {
  register: (data) => api.post('/auth/register', data).then((r) => r.data),
  login:    (data) => api.post('/auth/login',    data).then((r) => r.data),
  logout:   ()     => api.post('/auth/logout').then((r) => r.data),
  me:       ()     => api.get('/users/me').then((r) => r.data.user),
  forgot:   (data) => api.post('/auth/forgot-password', data).then((r) => r.data),
  reset:    (data) => api.post('/auth/reset-password',  data).then((r) => r.data),
};

export const userApi = {
  search: (q)   => api.get('/users', { params: { q } }).then((r) => r.data.users),
  get:    (id)  => api.get(`/users/${id}`).then((r) => r.data.user),
  update: (id, data) => api.put(`/users/${id}`, data).then((r) => r.data.user),
  followers: (id) => api.get(`/followers/${id}`).then((r) => r.data.followers),
  following: (id) => api.get(`/following/${id}`).then((r) => r.data.following),
  follow:    (userId) => api.post('/follow', { userId }).then((r) => r.data),
};

export const postApi = {
  feed:     (cursor) => api.get('/posts', { params: { cursor, take: 10 } }).then((r) => r.data),
  trending: ()       => api.get('/posts/trending').then((r) => r.data.posts),
  byUser:   (id)     => api.get(`/posts/user/${id}`).then((r) => r.data.posts),
  search:   (q)      => api.get('/posts/search', { params: { q } }).then((r) => r.data.posts),
  create:   (data)   => api.post('/posts', data).then((r) => r.data.post),
  update:   (id, d)  => api.put(`/posts/${id}`, d).then((r) => r.data.post),
  remove:   (id)     => api.delete(`/posts/${id}`).then((r) => r.data),
};

export const socialApi = {
  like:    (postId) => api.post('/likes', { postId }).then((r) => r.data),
  comments:    (postId) => api.get(`/comments/${postId}`).then((r) => r.data.comments),
  addComment:  (data)   => api.post('/comments', data).then((r) => r.data.comment),
  delComment:  (id)     => api.delete(`/comments/${id}`).then((r) => r.data),
};

export const messageApi = {
  inbox:        ()        => api.get('/messages').then((r) => r.data.messages),
  conversation: (userId)  => api.get(`/messages/${userId}`).then((r) => r.data.messages),
  send:         (data)    => api.post('/messages', data).then((r) => r.data.message),
};

export const notificationApi = {
  list:    () => api.get('/notifications').then((r) => r.data.notifications),
  markRead:() => api.post('/notifications/read').then((r) => r.data),
};

export const uploadApi = {
  image: (file) => {
    const fd = new FormData();
    fd.append('file', file);
    return api.post('/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data.url);
  },
};
