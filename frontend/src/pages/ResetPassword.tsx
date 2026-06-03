import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { authApi } from '../api';

export default function ResetPassword() {
  const { register, handleSubmit } = useForm();
  const navigate = useNavigate();
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <form onSubmit={handleSubmit(async (d) => {
        try { await authApi.reset(d); toast.success('Password reset'); navigate('/login'); }
        catch (e) { toast.error((e as { response?: { data?: { message?: string } } }).response?.data?.message || 'Failed'); }
      })} className="card p-6 max-w-md w-full space-y-3">
        <h1 className="text-2xl font-bold">Reset password</h1>
        <input className="input" placeholder="Reset token" {...register('token')} />
        <input className="input" type="password" placeholder="New password" {...register('password')} />
        <button className="btn-primary w-full">Reset</button>
      </form>
    </div>
  );
}
