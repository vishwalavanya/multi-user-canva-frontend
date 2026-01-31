

import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Pencil } from 'lucide-react';

type AuthMode = 'login' | 'signup';

export function AuthPage() {
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { login, signup, error, clearError } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (mode === 'signup') {
        await signup(email, username, password);
      } else {
        await login(username, password);
      }
    } catch {
      
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleMode = () => {
    setMode((prev) => (prev === 'login' ? 'signup' : 'login'));
    clearError();
    setEmail('');
    setUsername('');
    setPassword('');
  };

  return (
    // Gradient background with floating orbs for visual interest styles 
    <div className="min-h-screen flex items-center justify-center p-4 auth-page-bg">
      <div className="w-full max-w-md relative z-10">
  
        <div className="text-center mb-10">
          <div className="inline-block logo-container mb-5 shadow-xl shadow-primary/30">
            <div className="logo-inner w-20 h-20 flex items-center justify-center">
              <Pencil className="w-10 h-10 text-amber-300 drop-shadow-lg" strokeWidth={2.5} />
            </div>
          </div>
          <h1 className="text-4xl font-bold gradient-text tracking-tight">DrawBoard</h1>
          <p className="text-muted-foreground mt-3 text-base font-medium">
            Real-time collaborative whiteboard
          </p>
        </div>

        <div className="auth-card-enhanced">
          <h2 className="text-2xl font-bold text-foreground mb-2 text-center">
            {mode === 'login' ? 'Welcome back!' : 'Get started'}
          </h2>
          <p className="text-muted-foreground text-sm mb-6 text-center">
            {mode === 'login' ? 'Sign in to continue drawing' : 'Create your account to start collaborating'}
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            {mode === 'signup' && (
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  className="h-11"
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="username" className="text-sm font-medium">Username</Label>
              <Input
                id="username"
                type="text"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                autoComplete="username"
                minLength={3}
                maxLength={20}
                className="h-11"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-medium">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                minLength={6}
                className="h-11"
              />
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
                {error}
              </div>
            )}

            <Button
              type="submit"
              className="w-full h-12 text-base font-semibold bg-gradient-to-r from-primary to-[hsl(250,70%,55%)] hover:from-primary/90 hover:to-[hsl(250,70%,50%)] shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/35 transition-all duration-300 rounded-xl"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  {mode === 'login' ? 'Signing in...' : 'Creating account...'}
                </>
              ) : (
                mode === 'login' ? 'Sign in →' : 'Create account →'
              )}
            </Button>
          </form>

        
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">or</span>
            </div>
          </div>

          <div className="text-center">
            <button
              type="button"
              onClick={toggleMode}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              {mode === 'login' ? (
                <>Don't have an account? <span className="text-primary font-semibold hover:underline">Sign up</span></>
              ) : (
                <>Already have an account? <span className="text-primary font-semibold hover:underline">Sign in</span></>
              )}
            </button>
          </div>
        </div>

      
        <div className="text-center mt-8 space-y-3">
          <p className="text-sm text-muted-foreground font-medium">
            ✨ Draw together in real-time with anyone, anywhere
          </p>
          <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground/70">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-[hsl(var(--online))]"></span>
              Live sync
            </span>
            <span>•</span>
            <span>🎨 Multiple tools</span>
            <span>•</span>
            <span>🤝 Collaborate</span>
          </div>
        </div>
      </div>
    </div>
  );
}
