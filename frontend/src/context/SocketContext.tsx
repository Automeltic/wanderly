import React, { createContext, useEffect, useCallback, type ReactNode } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { connectSocket, disconnectSocket } from '@/lib/socket';

interface SocketContextType {
  isConnected: boolean;
}

export const SocketContext = createContext<SocketContextType>({
  isConnected: false,
});

export function SocketProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated, token } = useAuth();

  useEffect(() => {
    if (isAuthenticated && token) {
      const socket = connectSocket(token);
      return () => {
        socket.disconnect();
      };
    } else {
      disconnectSocket();
    }
  }, [isAuthenticated, token]);

  return (
    <SocketContext.Provider value={{ isConnected: isAuthenticated }}>
      {children}
    </SocketContext.Provider>
  );
}
