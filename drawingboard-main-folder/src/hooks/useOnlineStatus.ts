
import { useState, useEffect } from 'react';
import { getSocket, SOCKET_EVENTS } from '@/lib/socket';

export interface OnlineUser {
  username: string;
}

interface OnlineStatusState {
  onlineUsers: OnlineUser[];
  isAnyoneOnline: boolean;
  loading: boolean;
}

export function useOnlineStatus(): OnlineStatusState {
  const [onlineUsers, setOnlineUsers] = useState<OnlineUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const socket = getSocket();

    const handleUsersUpdate = (users: (string | { username: string })[]) => {
      const userList: OnlineUser[] = users.map((user) => {
      
        if (typeof user === 'object' && user !== null && 'username' in user) {
          return { username: user.username };
        }
       
        return { username: String(user) };
      });
      
      setOnlineUsers(userList);
      setLoading(false);
    };

    
    socket.on(SOCKET_EVENTS.USERS_UPDATE, handleUsersUpdate);

    
    socket.on('connect', () => {
      setLoading(false);
    });

   
    if (socket.connected) {
      setLoading(false);
    }

    return () => {
      socket.off(SOCKET_EVENTS.USERS_UPDATE, handleUsersUpdate);
    };
  }, []);

  return {
    onlineUsers,
    isAnyoneOnline: onlineUsers.length > 0,
    loading,
  };
}
