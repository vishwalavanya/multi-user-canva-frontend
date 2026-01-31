
import { useAuth } from '@/hooks/useAuth';
import { AuthPage } from '@/components/AuthPage';
import { Dashboard } from '@/pages/Dashboard';
import { Loader2 } from 'lucide-react';

function Index() {
  const { user, profile, loading, logout } = useAuth();

 
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto" />
          <p className="mt-4 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user || !profile) {
    return <AuthPage />;
  }


  return <Dashboard user={profile} onLogout={logout} />;
}

export default Index;
