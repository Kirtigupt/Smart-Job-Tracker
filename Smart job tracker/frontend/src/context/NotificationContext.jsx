import { createContext, useState, useEffect, useContext, useCallback } from 'react';
import api from '../services/api';
import { AuthContext } from './AuthContext';

export const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Track IDs dismissed permanently by the user
  const [dismissedIds, setDismissedIds] = useState([]);
  
  // Track IDs closed from the floating popup overlay for this session
  const [popupClosedIds, setPopupClosedIds] = useState([]);

  // Load dismissed IDs from localStorage whenever the user changes
  useEffect(() => {
    if (user?._id) {
      const storedDismissed = localStorage.getItem(`dismissed_notifications_${user._id}`);
      if (storedDismissed) {
        try {
          setDismissedIds(JSON.parse(storedDismissed));
        } catch (e) {
          console.error("Failed to parse dismissed notifications", e);
          setDismissedIds([]);
        }
      } else {
        setDismissedIds([]);
      }
      // Reset session popup closed IDs when user changes
      setPopupClosedIds([]);
    } else {
      setNotifications([]);
      setDismissedIds([]);
      setPopupClosedIds([]);
    }
  }, [user?._id]);

  const fetchNotifications = useCallback(async () => {
    if (!user?._id) return;
    try {
      const res = await api.get('/jobs/reminders');
      // Filter out any notifications that have been permanently dismissed
      setNotifications(res.data || []);
    } catch (error) {
      console.error('Failed to fetch job reminders', error);
    } finally {
      setLoading(false);
    }
  }, [user?._id]);

  // Fetch notifications on mount and periodically
  useEffect(() => {
    if (user?._id) {
      setLoading(true);
      fetchNotifications();

      // Poll for reminders every 5 minutes
      const interval = setInterval(() => {
        fetchNotifications();
      }, 5 * 60 * 1000);

      return () => clearInterval(interval);
    }
  }, [fetchNotifications, user?._id]);

  // Active notifications visible in the bell dropdown (not permanently dismissed)
  const activeNotifications = notifications.filter(n => !dismissedIds.includes(n.id));

  // Notifications visible in the floating overlay popup (neither permanently dismissed nor closed from popup)
  const popupNotifications = activeNotifications.filter(n => !popupClosedIds.includes(n.id));

  // Permanently dismiss a notification (removes from bell dropdown and popup)
  const dismissNotification = (id) => {
    const updated = [...dismissedIds, id];
    setDismissedIds(updated);
    if (user?._id) {
      localStorage.setItem(`dismissed_notifications_${user._id}`, JSON.stringify(updated));
    }
  };

  // Temporarily close a notification popup overlay (keeps it accessible in the bell dropdown)
  const closePopup = (id) => {
    if (!popupClosedIds.includes(id)) {
      setPopupClosedIds(prev => [...prev, id]);
    }
  };

  // Clear all notifications permanently for this user
  const clearAllNotifications = () => {
    const allIds = notifications.map(n => n.id);
    const updated = [...new Set([...dismissedIds, ...allIds])];
    setDismissedIds(updated);
    if (user?._id) {
      localStorage.setItem(`dismissed_notifications_${user._id}`, JSON.stringify(updated));
    }
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications: activeNotifications,
        popupNotifications,
        unreadCount: activeNotifications.length,
        loading,
        dismissNotification,
        closePopup,
        clearAllNotifications,
        refreshNotifications: fetchNotifications
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};
