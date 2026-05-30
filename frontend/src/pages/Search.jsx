import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { userApi, postApi } from '../api';
import { useDebounce } from '../hooks/useDebounce';
import Avatar from '../components/Avatar';
import PostCard from '../features/posts/PostCard';

export default function Search() {
  const [q, setQ] = useState('');
  const dq = useDebounce(q, 300);
  const { data: users = [] }  = useQuery({ queryKey: ['s-users', dq],  queryFn: () => userApi.search(dq),  enabled: dq.length > 1 });
  const { data: posts = [] }  = useQuery({ queryKey: ['s-posts', dq],  queryFn: () => postApi.search(dq),  enabled: dq.length > 1 });

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <input className="input" placeholder="Search users, posts, #hashtags..."
        value={q} onChange={(e) => setQ(e.target.value)} />
      {dq.length > 1 && (
        <>
          <h2 className="font-semibold mt-4">People</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {users.map((u) => (
              <Link key={u.id} to={`/profile/${u.id}`}
                className="card p-3 flex items-center gap-3 hover:bg-slate-50 dark:hover:bg-slate-900">
                <Avatar user={u} />
                <div>
                  <div className="font-medium">{u.fullName}</div>
                  <div className="text-xs text-slate-500">@{u.username}</div>
                </div>
              </Link>
            ))}
          </div>

          <h2 className="font-semibold mt-6">Posts</h2>
          {posts.map((p) => <PostCard key={p.id} post={p} />)}
        </>
      )}
    </div>
  );
}
