import { useParams, Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { userApi, postApi } from '../api';
import Avatar from '../components/Avatar';
import PostCard from '../features/posts/PostCard';
import Skeleton from '../components/Skeleton';
import type { RootState } from '../store';

export default function Profile() {
  const { id } = useParams();
  const me = useSelector((s: RootState) => s.auth.user);
  const qc = useQueryClient();

  const { data: user, isLoading } = useQuery({ queryKey: ['user', id], queryFn: () => userApi.get(id!) });
  const { data: posts = [] } = useQuery({ queryKey: ['user-posts', id], queryFn: () => postApi.byUser(id!) });

  const follow = useMutation({
    mutationFn: () => userApi.follow(id!),
    onSuccess: (r) => {
      toast.success(r.following ? 'Following' : 'Unfollowed');
      qc.invalidateQueries({ queryKey: ['user', id] });
    },
  });

  if (isLoading || !user) return <Skeleton className="h-60" />;

  return (
    <div className="space-y-6">
      <div className="card overflow-hidden">
        <div className="h-40 bg-gradient-to-r from-brand-500 to-brand-700" />
        <div className="p-4 -mt-12">
          <Avatar user={user} size={88} />
          <div className="flex items-start justify-between flex-wrap gap-2 mt-2">
            <div>
              <h1 className="text-2xl font-bold">{user.fullName}</h1>
              <p className="text-slate-500">@{user.username}</p>
              {user.headline && <p className="mt-1">{user.headline}</p>}
              {user.bio && <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{user.bio}</p>}
              <div className="mt-3 text-sm flex gap-4 text-slate-500">
                <span><b className="text-slate-900 dark:text-slate-100">{user._count?.posts}</b> posts</span>
                <span><b className="text-slate-900 dark:text-slate-100">{user._count?.followers}</b> followers</span>
                <span><b className="text-slate-900 dark:text-slate-100">{user._count?.following}</b> following</span>
              </div>
            </div>
            {me?.id === user.id ? (
              <Link to="/settings" className="btn-ghost">Edit profile</Link>
            ) : (
              <button className="btn-primary" onClick={() => follow.mutate()}>Follow</button>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Posts</h2>
        {posts.length === 0 && <p className="text-slate-500">No posts yet.</p>}
        {posts.map((p) => <PostCard key={p.id} post={p} />)}
      </div>
    </div>
  );
}
