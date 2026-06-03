import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function Landing() {
  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl text-center space-y-6">
        <h1 className="text-5xl font-bold">
          Welcome to <span className="text-brand-600">Clara-media</span>
        </h1>
        <p className="text-lg text-slate-500 dark:text-slate-400">
          A LinkedIn-inspired social network for developers — share posts, follow peers, chat in real time.
        </p>
        <div className="flex justify-center gap-3">
          <Link to="/register" className="btn-primary">Get started</Link>
          <Link to="/login" className="btn-ghost">I have an account</Link>
        </div>
      </motion.div>
    </div>
  );
}
