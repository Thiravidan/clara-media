import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { authApi } from '../api';

export default function ForgotPassword() {
  const { register, handleSubmit } = useForm();
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <form onSubmit={handleSubmit(async (d) => {
        await authApi.forgot(d);
        toast.success('If the email exists, a reset token was sent.');
      })} className="card p-6 max-w-md w-full space-y-3">
        <h1 className="text-2xl font-bold">Forgot password</h1>
        <input className="input" placeholder="Email" {...register('email')} />
        <button className="btn-primary w-full">Send reset link</button>
      </form>
    </div>
  );
}
