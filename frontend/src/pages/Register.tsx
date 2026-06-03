import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { authApi } from '../api';

const schema = z.object({
  username: z.string().min(3).regex(/^[a-zA-Z0-9_]+$/, 'letters, numbers, underscore only'),
  fullName: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
});

type RegisterForm = z.infer<typeof schema>;

export default function Register() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } =
    useForm<RegisterForm>({ resolver: zodResolver(schema) });
  const navigate = useNavigate();

  const onSubmit = async (data: RegisterForm) => {
    try {
      await authApi.register(data);
      toast.success('Account created! Please sign in.');
      navigate('/login');
    } catch (e) {
      toast.error((e as { response?: { data?: { message?: string } } }).response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <form onSubmit={handleSubmit(onSubmit)} className="card p-6 w-full max-w-md space-y-3">
        <h1 className="text-2xl font-bold">Join Clara-media</h1>
        {['username', 'fullName', 'email', 'password'].map((f) => (
          <div key={f}>
            <label className="text-sm capitalize">{f}</label>
            <input className="input" type={f === 'password' ? 'password' : 'text'} {...register(f as keyof RegisterForm)} />
            {errors[f as keyof RegisterForm] && <p className="text-red-500 text-sm">{errors[f as keyof RegisterForm]?.message as string}</p>}
          </div>
        ))}
        <button className="btn-primary w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Creating...' : 'Create account'}
        </button>
        <p className="text-sm text-center">
          Already a member? <Link to="/login" className="text-brand-600">Sign in</Link>
        </p>
      </form>
    </div>
  );
}
