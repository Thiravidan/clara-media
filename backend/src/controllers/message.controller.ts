import { asyncHandler } from '../utils/apiError';
import { messageService, notificationService } from '../services/message.service';

export const inbox = asyncHandler(async (req, res) => {
  const messages = await messageService.inbox(req.user!.id);
  res.json({ success: true, messages });
});

export const conversation = asyncHandler(async (req, res) => {
  const messages = await messageService.conversation(req.user!.id, req.params.userId.toString());
  await messageService.markRead(req.user!.id, req.params.userId.toString());
  res.json({ success: true, messages });
});

export const send = asyncHandler(async (req, res) => {
  const message = await messageService.send({ senderId: req.user!.id, ...req.body });
  res.status(201).json({ success: true, message });
});

export const notifications = asyncHandler(async (req, res) => {
  const list = await notificationService.list(req.user!.id);
  res.json({ success: true, notifications: list });
});

export const markNotificationsRead = asyncHandler(async (req, res) => {
  await notificationService.markAllRead(req.user!.id);
  res.json({ success: true });
});
