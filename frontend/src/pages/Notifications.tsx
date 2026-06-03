import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { useEffect } from 'react';
import { notificationApi } from '../api';
import { getSocket } from '../services/socket';
import { timeAgo } from '../utils/format';

const label: Record<string, string> = {
  LIKE:    'liked your post',
  COMMENT: 'commented on your post',
  FOLLOW:  'started following you',
};

export default function Notifications() {
  const qc = useQueryClient();
  const { data: list = [] } = useQuery({ queryKey: ['notifications'], queryFn: notificationApi.list });
  const markRead = useMutation({
    mutationFn: notificationApi.markRead,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  });

  useEffect(() => { markRead.mutate(); /* eslint-disable-next-line */ }, []);

  useEffect(() => {
    const s = getSocket();
    if (!s) return;
    const handler = () => qc.invalidateQueries({ queryKey: ['notifications'] });
    s.on('notification:new', handler);
    return () => { s.off('notification:new', handler); };
  }, [qc]);

  return (
    <div className="max-w-xl mx-auto space-y-2">
      <h1 className="text-2xl font-bold mb-4">Notifications</h1>
      {list.length === 0 && <p className="text-slate-500">No notifications yet.</p>}
      {list.map((n) => (
        <div key={n.id} className={`card p-3 flex justify-between ${n.isRead ? 'opacity-70' : ''}`}>
          <div>
            <p className="text-sm">{label[n.type] || n.type}</p>
            <p className="text-xs text-slate-500">{timeAgo(n.createdAt)}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
