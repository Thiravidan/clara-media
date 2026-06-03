import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { userApi, uploadApi } from '../api';
import { setUser } from '../store/authSlice';
import type { RootState } from '../store';
import type { User } from '../types';

type SettingsForm = Partial<User>;

export default function Settings() {
  const me = useSelector((s: RootState) => s.auth.user);
  const dispatch = useDispatch();
  const { register, handleSubmit } = useForm<SettingsForm>({ defaultValues: me ?? {} });

  const save = useMutation<User, Error, SettingsForm>({
    mutationFn: (data) => userApi.update(me!.id, data),
    onSuccess: (u) => { dispatch(setUser(u)); toast.success('Saved'); },
    onError: (e) => toast.error((e as unknown as { response?: { data?: { message?: string } } }).response?.data?.message || 'Failed'),
  });

  const onAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await uploadApi.image(file);
    save.mutate({ profileImage: url });
  };

  return (
    <form onSubmit={handleSubmit((d) => save.mutate(d))}
      className="card p-6 max-w-2xl mx-auto space-y-4">
      <h1 className="text-2xl font-bold">Edit profile</h1>

      <div>
        <label className="text-sm">Profile image</label>
        <input type="file" accept="image/*" onChange={onAvatar} className="block mt-1" />
      </div>

      {['fullName', 'headline', 'bio', 'location', 'website', 'github', 'linkedin'].map((f) => (
        <div key={f}>
          <label className="text-sm capitalize">{f}</label>
          <input className="input" {...register(f as keyof SettingsForm)} />
        </div>
      ))}

      <button className="btn-primary">Save changes</button>
    </form>
  );
}
