import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Toast } from '../components/ui';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { email, password });
      login(data.token, data.user);
      navigate('/');
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden lg:flex flex-col justify-between overflow-hidden p-12">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-indigo-500/20 text-xl">📚</div>
          <span className="text-lg font-bold text-white">LibraryOS</span>
        </div>
        <div className="relative z-10 max-w-md">
          <h1 className="text-4xl font-extrabold leading-tight text-white">
            The modern way to run your library.
          </h1>
          <p className="mt-4 text-slate-400">
            Catalog management, member tracking, lending and fines — all in one elegant workspace.
          </p>
        </div>
        <p className="text-xs text-slate-500">© {new Date().getFullYear()} LibraryOS · Management Suite</p>
        <div className="pointer-events-none absolute -right-24 top-1/3 h-96 w-96 rounded-full bg-indigo-600/20 blur-3xl" />
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center p-6">
        <form onSubmit={submit} className="card w-full max-w-sm p-7">
          <h2 className="text-xl font-bold text-white">Welcome back</h2>
          <p className="mt-1 text-sm text-slate-400">Sign in to your account to continue.</p>

          <div className="mt-6 space-y-4">
            <div>
              <label className="label">Email</label>
              <input
                className="input"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@library.io"
                required
              />
            </div>
            <div>
              <label className="label">Password</label>
              <input
                className="input"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>

            {error && <Toast message={error} kind="error" />}

            <button className="btn-primary w-full" disabled={loading}>
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </div>

          <p className="mt-5 text-center text-sm text-slate-400">
            No account?{' '}
            <Link to="/register" className="font-semibold text-indigo-300 hover:text-indigo-200">
              Create one
            </Link>
          </p>

          <div className="mt-5 rounded-xl border border-white/10 bg-white/5 p-3 text-[11px] leading-relaxed text-slate-400">
            <p className="font-semibold text-slate-300">Demo accounts</p>
            admin@library.io / Admin123 &nbsp;·&nbsp; alice@library.io / Alice123
          </div>
        </form>
      </div>
    </div>
  );
}
