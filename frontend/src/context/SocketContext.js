import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const { token, isAuthenticated, updateProfile } = useAuth();

  useEffect(() => {
    if (isAuthenticated && token) {
      // Initialize socket connection
      const newSocket = io(process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000', {
        auth: {
          token: token
        }
      });

      newSocket.on('connect', () => {
        console.log('Socket connected');
        setIsConnected(true);
      });

      newSocket.on('disconnect', () => {
        console.log('Socket disconnected');
        setIsConnected(false);
      });

      newSocket.on('connect_error', (error) => {
        console.error('Socket connection error:', error);
        setIsConnected(false);
      });

      newSocket.on('user_updated', async () => {
        try {
          const resp = await fetch((process.env.REACT_APP_API_URL || 'http://localhost:5000/api') + '/auth/profile', {
            headers: { Authorization: `Bearer ${token}` }
          });
          const json = await resp.json();
          if (json?.data?.user) {
            // directly update auth context via updateProfile-like flow
            updateProfile({});
          }
        } catch {}
      });

      setSocket(newSocket);

      return () => {
        newSocket.close();
      };
    } else {
      if (socket) {
        socket.close();
        setSocket(null);
        setIsConnected(false);
      }
    }
  }, [isAuthenticated, token]); // Removed socket from dependencies to prevent infinite loop

  const joinRoom = (room = 'general') => {
    if (socket) {
      socket.emit('join', room);
    }
  };

  const leaveRoom = (room = 'general') => {
    if (socket) {
      socket.emit('leave', room);
    }
  };

  const sendMessage = (message, room = 'general') => {
    if (socket) {
      socket.emit('send_message', { message, room });
    }
  };

  const joinAdmin = () => {
    if (socket) {
      socket.emit('join_admin');
    }
  };

  const value = {
    socket,
    isConnected,
    joinRoom,
    leaveRoom,
    sendMessage,
    joinAdmin
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};
