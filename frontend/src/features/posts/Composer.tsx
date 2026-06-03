import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { postApi, uploadApi } from '../../api';

export default function Composer() {
  const [content, setContent] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const qc = useQueryClient();

  const create = useMutation({
    mutationFn: async () => {
      let imageUrl;
      if (file) imageUrl = await uploadApi.image(file);
      return postApi.create({ content, imageUrl });
    },
    onSuccess: () => {
      setContent(''); setFile(null);
      qc.invalidateQueries({ queryKey: ['feed'] });
      toast.success('Posted!');
    },
    onError: (e: unknown) => toast.error((e as { response?: { data?: { message?: string } } }).response?.data?.message || 'Failed'),
    onSettled: () => setBusy(false),
  });

  return (
    <div className="card p-4 space-y-3">
      <textarea className="input min-h-[80px]" placeholder="Share something with the dev community..."
        value={content} onChange={(e) => setContent(e.target.value)} />
      <div className="flex items-center justify-between">
        <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          className="text-sm" />
        <button className="btn-primary" disabled={!content || busy}
          onClick={() => { setBusy(true); create.mutate(); }}>
          {busy ? 'Posting...' : 'Post'}
        </button>
      </div>
    </div>
  );
}
