import React, { createContext, useContext, useState, useEffect } from 'react';
import { useSocket } from './SocketContext';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const AlertContext = createContext();

export const useAlert = () => {
  const context = useContext(AlertContext);
  if (!context) {
    throw new Error('useAlert must be used within an AlertProvider');
  }
  return context;
};

export const AlertProvider = ({ children }) => {
  const [alerts, setAlerts] = useState([]);
  const [emergencyAlerts, setEmergencyAlerts] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const { socket } = useSocket();
  const { user } = useAuth();

  useEffect(() => {
    if (socket && user) {
      // Join institution room for targeted alerts
      socket.emit('join-institution', user.institution);

      // Listen for emergency notifications
      socket.on('emergency-notification', (alert) => {
        setAlerts(prev => [alert, ...prev]);
        setUnreadCount(prev => prev + 1);
        
        // Show toast notification
        toast.error(`🚨 Emergency Alert: ${alert.title}`, {
          duration: 10000,
          style: {
            background: '#dc2626',
            color: 'white',
            fontWeight: 'bold'
          }
        });
      });

      // Listen for emergency SOS
      socket.on('emergency-sos', (alert) => {
        setEmergencyAlerts(prev => [alert, ...prev]);
        setUnreadCount(prev => prev + 1);
        
        // Show critical toast notification
        toast.error(`🚨 EMERGENCY SOS: ${alert.title}`, {
          duration: 15000,
          style: {
            background: '#dc2626',
            color: 'white',
            fontWeight: 'bold',
            fontSize: '16px'
          }
        });
      });

      // Listen for general alerts
      socket.on('alert', (alert) => {
        setAlerts(prev => [alert, ...prev]);
        setUnreadCount(prev => prev + 1);
        
        toast(alert.message, {
          icon: '📢',
          duration: 5000
        });
      });
    }

    return () => {
      if (socket) {
        socket.off('emergency-notification');
        socket.off('emergency-sos');
        socket.off('alert');
      }
    };
  }, [socket, user]);

  const markAsRead = (alertId) => {
    setAlerts(prev => 
      prev.map(alert => 
        alert._id === alertId ? { ...alert, isRead: true } : alert
      )
    );
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  const markAllAsRead = () => {
    setAlerts(prev => 
      prev.map(alert => ({ ...alert, isRead: true }))
    );
    setUnreadCount(0);
  };

  const addAlert = (alert) => {
    setAlerts(prev => [alert, ...prev]);
    setUnreadCount(prev => prev + 1);
  };

  const removeAlert = (alertId) => {
    setAlerts(prev => prev.filter(alert => alert._id !== alertId));
  };

  const value = {
    alerts,
    emergencyAlerts,
    unreadCount,
    markAsRead,
    markAllAsRead,
    addAlert,
    removeAlert
  };

  return (
    <AlertContext.Provider value={value}>
      {children}
    </AlertContext.Provider>
  );
};
