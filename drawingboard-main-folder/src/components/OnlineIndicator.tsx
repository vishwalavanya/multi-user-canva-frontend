

import { useState, useRef, useEffect } from 'react';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { ChevronDown, ChevronUp, Users } from 'lucide-react';

export function OnlineIndicator() {
  const [isOpen, setIsOpen] = useState(false);
  const { onlineUsers, isAnyoneOnline, loading } = useOnlineStatus();
  const containerRef = useRef<HTMLDivElement>(null);

  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const togglePopup = () => setIsOpen((prev) => !prev);

  return (
    <div ref={containerRef} className="relative">
      
      <button
        onClick={togglePopup}
        className="floating-toolbar flex items-center gap-2 px-3 py-2 hover:bg-secondary transition-colors"
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        
        <span
          className={`status-dot ${isAnyoneOnline ? 'online' : 'offline'}`}
          aria-hidden="true"
        />
        
        
        <span className="text-sm font-medium text-foreground">
          {loading ? 'Connecting...' : isAnyoneOnline ? 'Online' : 'Offline'}
        </span>

        
        {isOpen ? (
          <ChevronUp className="w-4 h-4 text-muted-foreground" />
        ) : (
          <ChevronDown className="w-4 h-4 text-muted-foreground" />
        )}
      </button>

   
      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-64 floating-toolbar popup-enter z-50">
          <div className="p-3 border-b border-border">
            <div className="flex items-center gap-2 text-sm font-medium text-foreground">
              <Users className="w-4 h-4 text-muted-foreground" />
              <span>Online Users ({onlineUsers.length})</span>
            </div>
          </div>

          <div className="max-h-60 overflow-y-auto p-2">
            {onlineUsers.length === 0 ? (
              <p className="text-sm text-muted-foreground p-2 text-center">
                No users online
              </p>
            ) : (
              <ul className="space-y-1">
                {onlineUsers.map((user, index) => (
                  <li
                    key={`${user.username}-${index}`}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-secondary transition-colors"
                  >
                   
                    <span className="status-dot online" aria-hidden="true" />
                   
                    <span className="text-sm font-medium text-online">
                      {user.username}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
