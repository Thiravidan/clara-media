import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { postApi, socialApi } from '../../api';
import Avatar from '../../components/Avatar';
import { timeAgo } from '../../utils/format';
import { useSelector } from 'react-redux';
import type { Post } from '../../types';
import type { RootState } from '../../store';

export default function PostCard({ post }: { post: Post }) {
  const me = useSelector((s: RootState) => s.auth.user);
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');

  const like = useMutation({
    mutationFn: () => socialApi.like(post.id),
    onMutate: async () => {
      post.__liked = !post.__liked;
      post.likesCount += post.__liked ? 1 : -1;
      qc.setQueriesData({ queryKey: ['feed'] }, (old) => old);
    },
    onError: () => toast.error('Could not like'),
  });

  const remove = useMutation({
    mutationFn: () => postApi.remove(post.id),
    onSuccess: () => { toast.success('Post deleted'); qc.invalidateQueries({ queryKey: ['feed'] }); },
  });

  const { data: comments = [] } = useQuery({
    queryKey: ['comments', post.id],
    queryFn: () => socialApi.comments(post.id),
    enabled: open,
  });

  const addComment = useMutation({
    mutationFn: () => socialApi.addComment({ postId: post.id, content: text }),
    onSuccess: () => {
      setText('');
      qc.invalidateQueries({ queryKey: ['comments', post.id] });
    },
  });

  return (
    <motion.article initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
      className="card p-4 space-y-3">
      <div className="flex items-center gap-3">
        <Link to={`/profile/${post.user.id}`}><Avatar user={post.user} /></Link>
        <div className="flex-1">
          <Link to={`/profile/${post.user.id}`} className="font-semibold hover:underline">
            {post.user.fullName}
          </Link>
          <div className="text-xs text-slate-500">
            @{post.user.username} · {timeAgo(post.createdAt)}
          </div>
        </div>
        {me?.id === post.user.id && (
          <button onClick={() => remove.mutate()}
            className="text-sm text-red-500 hover:underline">Delete</button>
        )}
      </div>

      <p className="whitespace-pre-wrap">{post.content}</p>
      {post.imageUrl && (
        <img src={post.imageUrl} alt="" className="rounded-xl max-h-96 w-full object-cover" />
      )}

      <div className="flex gap-4 text-sm text-slate-500 pt-2 border-t border-slate-100 dark:border-slate-800">
        <button onClick={() => like.mutate()} className="hover:text-brand-600">
          ♥ {post.likesCount}
        </button>
        <button onClick={() => setOpen((o) => !o)} className="hover:text-brand-600">
          💬 {post.commentsCount}
        </button>
      </div>

      {open && (
        <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          {comments.map((c) => (
            <div key={c.id} className="flex gap-2">
              <Avatar user={c.user} size={28} />
              <div className="text-sm">
                <span className="font-semibold mr-2">{c.user.fullName}</span>
                {c.content}
              </div>
            </div>
          ))}
          <div className="flex gap-2">
            <input className="input" placeholder="Add a comment..." value={text}
              onChange={(e) => setText(e.target.value)} />
            <button className="btn-primary" disabled={!text} onClick={() => addComment.mutate()}>
              Post
            </button>
          </div>
        </div>
      )}
    </motion.article>
  );
}
