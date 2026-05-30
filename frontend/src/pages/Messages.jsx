import { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import { messageApi, userApi } from '../api';
import { getSocket } from '../services/socket';
import Avatar from '../components/Avatar';
import { useDebounce } from '../hooks/useDebounce';

export default function Messages() {
  const me = useSelector((s) => s.auth.user);
  const qc = useQueryClient();
  const [peer, setPeer] = useState(null);
  const [text, setText] = useState('');
  const [typing, setTyping] = useState(false);
  const [online, setOnline] = useState(new Set());
  const [q, setQ] = useState('');
  const dq = useDebounce(q, 300);
  const endRef = useRef(null);

  const { data: inbox = [] } = useQuery({ queryKey: ['inbox'], queryFn: messageApi.inbox });
  const { data: searchResults = [] } = useQuery({
    queryKey: ['users-search', dq], queryFn: () => userApi.search(dq), enabled: dq.length > 1,
  });
  const { data: thread = [] } = useQuery({
    queryKey: ['thread', peer?.id], queryFn: () => messageApi.conversation(peer.id), enabled: !!peer,
  });

  const peers = useMemo(() => {
    const map = new Map();
    inbox.forEach((m) => {
      const other = m.senderId === me.id ? m.receiver : m.sender;
      if (other && !map.has(other.id)) map.set(other.id, other);
    });
    return Array.from(map.values());
  }, [inbox, me.id]);

  useEffect(() => {
    const s = getSocket();
    if (!s) return;
    const onNew = ({ from, message, id, at }) => {
      qc.setQueryData(['thread', from], (old = []) => [
        ...old, { id, senderId: from, receiverId: me.id, message, createdAt: new Date(at).toISOString() },
      ]);
      qc.invalidateQueries({ queryKey: ['inbox'] });
    };
    const onTyping = ({ from }) => {
      if (from === peer?.id) {
        setTyping(true);
        clearTimeout(window.__typingT);
        window.__typingT = setTimeout(() => setTyping(false), 1500);
      }
    };
    const onPresence = ({ userId, online }) =>
      setOnline((prev) => {
        const next = new Set(prev);
        online ? next.add(userId) : next.delete(userId);
        return next;
      });
    s.on('chat:new', onNew);
    s.on('chat:typing', onTyping);
    s.on('presence:update', onPresence);
    return () => { s.off('chat:new', onNew); s.off('chat:typing', onTyping); s.off('presence:update', onPresence); };
  }, [peer?.id, qc, me.id]);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [thread]);

  const send = async () => {
    if (!text || !peer) return;
    const saved = await messageApi.send({ receiverId: peer.id, message: text });
    getSocket()?.emit('chat:send', { to: peer.id, message: text, id: saved.id });
    qc.setQueryData(['thread', peer.id], (old = []) => [...old, saved]);
    setText('');
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 h-[75vh]">
      <div className="card p-3 overflow-auto">
        <input className="input mb-3" placeholder="Find user..." value={q}
          onChange={(e) => setQ(e.target.value)} />
        {(dq.length > 1 ? searchResults : peers).map((u) => (
          <button key={u.id} onClick={() => setPeer(u)}
            className="w-full flex items-center gap-2 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-left">
            <Avatar user={u} size={36} />
            <div className="flex-1">
              <div className="text-sm font-medium">{u.fullName || u.username}</div>
              <div className="text-xs text-slate-500 flex items-center gap-1">
                <span className={`w-2 h-2 rounded-full ${online.has(u.id) ? 'bg-green-500' : 'bg-slate-400'}`} />
                {online.has(u.id) ? 'online' : 'offline'}
              </div>
            </div>
          </button>
        ))}
        {dq.length <= 1 && peers.length === 0 && <p className="text-sm text-slate-500 p-2">Search for a user to start chatting.</p>}
      </div>

      <div className="card p-3 md:col-span-2 flex flex-col">
        {!peer ? (
          <div className="flex-1 flex items-center justify-center text-slate-500">
            Pick a conversation
          </div>
        ) : (
          <>
            <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 mb-2">
              <Avatar user={peer} size={36} />
              <div>
                <div className="font-semibold">{peer.fullName}</div>
                <div className="text-xs text-slate-500">
                  {online.has(peer.id) ? 'online' : 'offline'}{typing && ' · typing...'}
                </div>
              </div>
            </div>
            <div className="flex-1 overflow-auto space-y-2 px-1">
              {thread.map((m) => (
                <div key={m.id} className={`flex ${m.senderId === me.id ? 'justify-end' : ''}`}>
                  <div className={`max-w-xs px-3 py-2 rounded-2xl text-sm ${
                    m.senderId === me.id ? 'bg-brand-600 text-white' : 'bg-slate-200 dark:bg-slate-800'
                  }`}>
                    {m.message}
                  </div>
                </div>
              ))}
              <div ref={endRef} />
            </div>
            <div className="flex gap-2 mt-2">
              <input className="input" placeholder="Type a message..." value={text}
                onChange={(e) => { setText(e.target.value); getSocket()?.emit('chat:typing', { to: peer.id }); }}
                onKeyDown={(e) => e.key === 'Enter' && send()} />
              <button className="btn-primary" onClick={send} disabled={!text}>Send</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
