import { useState, FormEvent } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { Shield, Eye, EyeOff, Loader2, Mail, Lock } from 'lucide-react';

export default function Login() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Bitte alle Felder ausfüllen.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await signIn(email, password);
      setSuccess('Erfolgreich! Weiterleitung…');
      setTimeout(() => navigate('/'), 500);
    } catch (err: any) {
      setError(err?.message === 'Invalid login credentials'
        ? 'Ungültige E-Mail oder Passwort.'
        : (err?.message || 'Verbindungsfehler.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen" style={{
      background: 'radial-gradient(ellipse at 20% 50%, hsl(235 86% 65% / 0.15) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, hsl(0 72% 51% / 0.1) 0%, transparent 50%), hsl(225 20% 5%)'
    }}>
      <div className="w-full max-w-md mx-4 bg-card border border-border rounded-2xl p-10 shadow-2xl">
        <div className="text-center mb-9">
          <Shield className="h-14 w-14 mx-auto mb-3 text-primary drop-shadow-[0_0_20px_hsl(235_86%_65%_/_0.6)]" />
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-primary to-purple-400 bg-clip-text text-transparent">
            BAN-GT
          </h1>
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground mt-1">Admin Panel</p>
        </div>

        {error && (
          <div className="mb-5 px-4 py-3 rounded-md text-sm font-medium border-l-[3px] border-destructive bg-destructive/15 text-destructive">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-5 px-4 py-3 rounded-md text-sm font-medium border-l-[3px] border-success bg-success/15 text-success">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">E-Mail</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="admin@example.com"
                className="w-full bg-secondary border border-border rounded-md pl-10 pr-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition"
                autoComplete="email"
                autoFocus
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Passwort</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-secondary border border-border rounded-md pl-10 pr-10 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition"
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 mt-2 rounded-md font-bold text-primary-foreground bg-gradient-to-r from-primary to-purple-500 shadow-lg shadow-primary/40 hover:opacity-90 active:scale-[0.98] transition disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {loading ? 'Anmelden…' : 'Anmelden'}
          </button>
        </form>

        <p className="text-center text-muted-foreground text-xs mt-7 pt-5 border-t border-border">
          BAN-GT Moderation System — Nur für autorisierte Benutzer
        </p>
      </div>
    </div>
  );
}
