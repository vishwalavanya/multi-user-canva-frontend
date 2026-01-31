
import { DrawingCanvas } from '@/components/DrawingCanvas';
import { UserProfile } from '@/hooks/useAuth';

interface DashboardProps {
  user: UserProfile;
  onLogout: () => void;
}

export function Dashboard({ user, onLogout }: DashboardProps) {
  return <DrawingCanvas user={user} onLogout={onLogout} />;
}
