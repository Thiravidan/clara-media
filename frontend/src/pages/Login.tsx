import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import toast from 'react-hot-toast';
import { authApi } from '../api';
import { setAuth } from '../store/authSlice';

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

type LoginForm = z.infer<typeof schema>;

export default function Login() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } =
    useForm<LoginForm>({ resolver: zodResolver(schema) });
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const onSubmit = async (data: LoginForm) => {
    try {
      const res = await authApi.login(data);
      dispatch(setAuth({ user: res.user, accessToken: res.accessToken }));
      toast.success(`Welcome back, ${res.user.fullName}!`);
      navigate('/');
    } catch (e) {
      toast.error((e as { response?: { data?: { message?: string } } }).response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <form onSubmit={handleSubmit(onSubmit)} className="card p-6 w-full max-w-md space-y-4">
        <h1 className="text-2xl font-bold">Welcome back</h1>
        <div>
          <label className="text-sm">Email</label>
          <input className="input" type="email" {...register('email')} />
          {errors.email && <p className="text-red-500 text-sm">{errors.email.message as string}</p>}
        </div>
        <div>
          <label className="text-sm">Password</label>
          <input className="input" type="password" {...register('password')} />
          {errors.password && <p className="text-red-500 text-sm">{errors.password.message as string}</p>}
        </div>
        <button className="btn-primary w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Signing in...' : 'Sign in'}
        </button>
        <div className="text-sm flex justify-between">
          <Link to="/forgot-password" className="text-brand-600 hover:underline">Forgot?</Link>
          <Link to="/register" className="text-brand-600 hover:underline">Create account</Link>
        </div>
      </form>
    </div>
  );
}
