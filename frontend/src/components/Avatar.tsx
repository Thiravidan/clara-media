import type { User } from '../types';
import { initials } from '../utils/format';

interface AvatarProps {
  user?: Partial<Pick<User, 'profileImage' | 'username' | 'fullName'>>;
  size?: number;
}

export default function Avatar({ user, size = 40 }: AvatarProps) {
  const s = { width: size, height: size, fontSize: size * 0.4 };
  if (user?.profileImage) {
    return <img src={user.profileImage} alt={user.username} style={s}
      className="rounded-full object-cover border border-slate-200 dark:border-slate-700" />;
  }
  return (
    <div style={s}
      className="rounded-full flex items-center justify-center bg-brand-600 text-white font-semibold">
      {initials(user?.fullName || user?.username || '?')}
    </div>
  );
}
