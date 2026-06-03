import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useEffect, useRef } from 'react';
import { postApi } from '../api';
import Composer from '../features/posts/Composer';
import PostCard from '../features/posts/PostCard';
import Skeleton from '../components/Skeleton';

export default function Feed() {
  const { data, fetchNextPage, hasNextPage, isFetching, isLoading } = useInfiniteQuery({
    queryKey: ['feed'],
    queryFn: ({ pageParam }) => postApi.feed(pageParam),
    initialPageParam: undefined,
    getNextPageParam: (last) => last.nextCursor || undefined,
  });

  const { data: trending = [] } = useQuery({
    queryKey: ['trending'], queryFn: postApi.trending,
  });

  const sentinelRef = useRef(null);
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const obs = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && hasNextPage && !isFetching) fetchNextPage();
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, [hasNextPage, isFetching, fetchNextPage]);

  const posts = data?.pages.flatMap((p) => p.posts) || [];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="md:col-span-2 space-y-4">
        <Composer />
        {isLoading
          ? Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-40" />)
          : posts.map((p) => <PostCard key={p.id} post={p} />)}
        <div ref={sentinelRef} className="h-10" />
        {isFetching && <div className="text-center text-sm text-slate-500">Loading more...</div>}
      </div>

      <aside className="space-y-4">
        <div className="card p-4">
          <h3 className="font-semibold mb-3">Trending</h3>
          <div className="space-y-2">
            {trending.slice(0, 5).map((p) => (
              <Link key={p.id} to={`/profile/${p.user.id}`}
                className="block text-sm hover:text-brand-600">
                <span className="font-medium">@{p.user.username}</span> · {p.content.slice(0, 60)}
              </Link>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}
