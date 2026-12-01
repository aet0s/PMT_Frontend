import React, { createContext, useContext, useEffect, useState, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from '../hooks/useAuth';
import { apiFetch, refreshAuthToken } from '../api/client';
import { SOCKET_URL, resolveBackendUrl } from '../api/config';
import {
  getNotificationSummary,
  getNotificationPreferences,
  markBoardNotificationsAsRead,
  markCardNotificationsAsRead,
  muteTarget,
  unmuteTarget
} from '../api/notifications';
import { playNotificationBellSound } from '../lib/notificationSound';
import { useToast } from '../components/ui/Toast';
import { useNotificationSound } from './NotificationSoundContext';

export const FALLBACK_SOCKET_CONTEXT = {
  socket: null,
  connected: false,
  isConnected: false,
  originId: '',
  notifications: [],
  unreadCount: 0,
  byBoardUnread: {},
  byCardUnread: {},
  byCategoryUnread: {},
  mutes: { boards: [], cards: [] },
  isBoardMuted: () => false,
  isCardMuted: () => false,
  markAsRead: () => {},
  markAsUnread: () => {},
  markAllAsRead: () => {},
  markBoardAsRead: () => {},
  markCardAsRead: () => {},
  deleteNotificationItem: () => {},
  clearAllRead: () => {},
  muteBoard: () => {},
  unmuteBoard: () => {},
  muteCard: () => {},
  unmuteCard: () => {},
  refetchNotifications: () => {},
  refetchSummary: () => {}
};

const SocketContext = createContext(FALLBACK_SOCKET_CONTEXT);

// Generate unique in-memory originId per browser tab
function getTabOriginId() {
  if (typeof window === 'undefined') return '';
  if (!window.__tabOriginId) {
    window.__tabOriginId = `tab-${Math.random().toString(36).substring(2, 9)}-${Date.now()}`;
  }
  return window.__tabOriginId;
}

export function SocketProvider({ children }) {
  const { user } = useAuth();
  const { enabled: soundEnabled } = useNotificationSound();
  let toastContext = null;
  try {
    toastContext = useToast();
  } catch {
    // Graceful fallback if rendered outside ToastProvider
  }

  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [byBoardUnread, setByBoardUnread] = useState({});
  const [byCardUnread, setByCardUnread] = useState({});
  const [byCategoryUnread, setByCategoryUnread] = useState({});
  const [mutes, setMutes] = useState({ boards: [], cards: [] });
  const originIdRef = useRef(getTabOriginId());
  const audioUnlockedRef = useRef(false);

  // Audio gesture unlock listener
  useEffect(() => {
    const unlockAudio = () => {
      audioUnlockedRef.current = true;
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
    window.addEventListener('pointerdown', unlockAudio, { passive: true });
    window.addEventListener('keydown', unlockAudio, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
  }, []);

  // Audio bell player (respects mutes, reduced-motion, and user setting)
  const playNotificationSound = useCallback((notification) => {
    try {
      if (!soundEnabled) return;

      // Never play for muted boards
      if (notification?.board_id && mutes.boards?.some((id) => Number(id) === Number(notification.board_id))) {
        return;
      }

      // Never play for muted cards
      if (notification?.card_id && mutes.cards?.some((id) => Number(id) === Number(notification.card_id))) {
        return;
      }

      playNotificationBellSound();
    } catch {
      // Audio playback failed or blocked
    }
  }, [mutes, soundEnabled]);

  const playSoundRef = useRef(playNotificationSound);
  playSoundRef.current = playNotificationSound;
  const toastRef = useRef(toastContext);
  toastRef.current = toastContext;

  // Fetch summary (total unread, by_board unread map, by_category map, mutes, preferences)
  const fetchSummary = useCallback(async () => {
    if (!user?.id) return;
    try {
      const data = await getNotificationSummary();
      if (typeof data.unread_total === 'number') {
        setUnreadCount(data.unread_total);
      }
      const boardMap = data.by_board || data.per_board;
      if (boardMap && typeof boardMap === 'object') {
        setByBoardUnread(boardMap);
      }
      const cardMap = data.by_card || data.per_card;
      if (cardMap && typeof cardMap === 'object') {
        setByCardUnread(cardMap);
      }
      if (data.by_category && typeof data.by_category === 'object') {
        setByCategoryUnread(data.by_category);
      }
      if (data.mutes) {
        setMutes(data.mutes);
      }
    } catch (err) {
      console.warn('Failed to load notification summary:', err);
    }
  }, [user?.id]);

  // Fetch top 10 notifications for quick bell access
  const fetchNotifications = useCallback(async () => {
    if (!user?.id) return;
    try {
      const data = await apiFetch('/api/notifications?page=1&limit=10');
      setNotifications(data.notifications || []);
      if (typeof data.unread_total === 'number') {
        setUnreadCount(data.unread_total);
      } else if (typeof data.unread_count === 'number') {
        setUnreadCount(data.unread_count);
      }
    } catch (err) {
      console.error('Failed to load notifications:', err);
    }
  }, [user?.id]);

  useEffect(() => {
    if (!user?.id) {
      if (socket) {
        socket.disconnect();
        setSocket(null);
        setConnected(false);
      }
      setNotifications([]);
      setUnreadCount(0);
      setByBoardUnread({});
      setByCardUnread({});
      return;
    }

    const serverUrl = resolveBackendUrl(SOCKET_URL);

    // Secure cookie-authenticated WebSocket handshake (Finding 4)
    const socketInstance = io(serverUrl, {
      withCredentials: true,
      autoConnect: true,
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 10000,
      transports: ['websocket', 'polling']
    });

    socketInstance.on('connect', () => {
      setConnected(true);
      fetchSummary();
      fetchNotifications();
    });

    socketInstance.on('connect_error', async (err) => {
      console.warn('Socket connection error:', err?.message);
      if (err?.message === 'unauthorized' || err?.message === 'SESSION_REVOKED') {
        const refreshed = await refreshAuthToken();
        if (refreshed) {
          socketInstance.connect();
        }
      }
    });

    socketInstance.on('disconnect', () => {
      setConnected(false);
    });

    socketInstance.on('notification:new', (notification) => {
      setNotifications((prev) => [notification, ...prev]);

      // Update unread totals
      if (typeof notification.unread_total === 'number') {
        setUnreadCount(notification.unread_total);
      } else {
        setUnreadCount((prev) => prev + 1);
      }

      // Update per-board unread count
      if (notification.board_id) {
        const bId = String(notification.board_id);
        setByBoardUnread((prev) => ({
          ...prev,
          [bId]: typeof notification.unread_board === 'number'
            ? notification.unread_board
            : ((prev[bId] || 0) + 1)
        }));
      }

      // Update per-card unread count
      if (notification.card_id) {
        const cId = String(notification.card_id);
        setByCardUnread((prev) => ({
          ...prev,
          [cId]: (prev[cId] || 0) + 1
        }));
      }

      // Only personal events produce toast and sound (other main events appear in bell silently)
      const PERSONAL_EVENTS = new Set([
        'card.assigned',
        'card.unassigned',
        'card.submitted_for_review',
        'card.changes_requested',
        'comment.mention',
        'comment.added',
        'comment.reply',
        'comment.thread_reply',
        'card.due_soon',
        'card.overdue'
      ]);

      const evType = notification.event_type || notification.type;
      const isPersonal = PERSONAL_EVENTS.has(evType);

      if (isPersonal) {
        playSoundRef.current?.(notification);

        let toastTitle = notification.title;
        if (!toastTitle) {
          if (evType === 'comment.reply') toastTitle = 'Comment Reply';
          else if (evType === 'comment.thread_reply') toastTitle = 'Thread Reply';
          else if (evType === 'comment.mention') toastTitle = 'Mention';
          else if (evType === 'comment.added') toastTitle = 'New Comment';
          else if (evType === 'card.assigned') toastTitle = 'Task Assigned';
          else if (evType === 'card.submitted_for_review') toastTitle = 'Submitted for Review';
          else if (evType === 'card.changes_requested') toastTitle = 'Returned from Review';
          else toastTitle = 'Notification';
        }

        try {
          toastRef.current?.show?.({
            type: notification.priority === 'urgent' ? 'error' : 'info',
            title: toastTitle,
            message: notification.message
          });
        } catch {
          // Toast failure ignored
        }
      }
    });

    setSocket(socketInstance);
    fetchNotifications();
    fetchSummary();

    return () => {
      socketInstance.disconnect();
    };
  }, [user?.id]);

  // Reconnect / resume on tab visibility change (after idle / backgrounding)
  useEffect(() => {
    if (!socket) return;
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        if (!socket.connected) {
          socket.connect();
        }
        fetchSummary();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [socket, fetchSummary]);

  // Activity / visibility heartbeat for Web Push active-user suppression (60s window)
  useEffect(() => {
    if (!socket) return;

    const emitHeartbeat = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
        const isFocused = typeof document.hasFocus === 'function' ? document.hasFocus() : true;
        if (isFocused) {
          socket.emit('activity:heartbeat', { visible: true, focused: true });
        }
      }
    };

    emitHeartbeat();
    const interval = setInterval(emitHeartbeat, 25000);

    const onFocus = () => emitHeartbeat();
    const onVisibility = () => {
      if (document.visibilityState === 'visible') emitHeartbeat();
    };

    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [socket]);

  const markAsRead = async (id) => {
    try {
      await apiFetch(`/api/notifications/${id}/read`, { method: 'PATCH' });
      let boardIdToDecrement = null;
      let cardIdToDecrement = null;
      setNotifications((prev) =>
        prev.map((n) => {
          if (n.id === id) {
            if (!n.is_read && n.board_id) boardIdToDecrement = String(n.board_id);
            if (!n.is_read && n.card_id) cardIdToDecrement = String(n.card_id);
            return { ...n, is_read: true };
          }
          return n;
        })
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
      if (boardIdToDecrement) {
        setByBoardUnread((prev) => ({
          ...prev,
          [boardIdToDecrement]: Math.max(0, (prev[boardIdToDecrement] || 1) - 1)
        }));
      }
      if (cardIdToDecrement) {
        setByCardUnread((prev) => {
          const nextVal = Math.max(0, (prev[cardIdToDecrement] || 1) - 1);
          if (nextVal === 0) {
            const copy = { ...prev };
            delete copy[cardIdToDecrement];
            return copy;
          }
          return { ...prev, [cardIdToDecrement]: nextVal };
        });
      }
    } catch (err) {
      console.error('Failed to mark notification read:', err);
    }
  };

  const markAsUnread = async (id) => {
    try {
      await apiFetch(`/api/notifications/${id}/unread`, { method: 'PATCH' });
      let boardIdToIncrement = null;
      setNotifications((prev) =>
        prev.map((n) => {
          if (n.id === id) {
            if (n.is_read && n.board_id) boardIdToIncrement = String(n.board_id);
            return { ...n, is_read: false };
          }
          return n;
        })
      );
      setUnreadCount((prev) => prev + 1);
      if (boardIdToIncrement) {
        setByBoardUnread((prev) => ({
          ...prev,
          [boardIdToIncrement]: (prev[boardIdToIncrement] || 0) + 1
        }));
      }
    } catch (err) {
      console.error('Failed to mark notification unread:', err);
    }
  };

  const markAllAsRead = async () => {
    try {
      await apiFetch('/api/notifications/read-all', { method: 'PATCH' });
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnreadCount(0);
      setByBoardUnread({});
      setByCardUnread({});
      setByCategoryUnread({});
    } catch (err) {
      console.error('Failed to mark all read:', err);
    }
  };

  const markBoardAsRead = async (boardId) => {
    if (!boardId) return;
    try {
      await markBoardNotificationsAsRead(boardId);
      const bKey = String(boardId);
      const prevBoardCount = byBoardUnread[bKey] || 0;
      setNotifications((prev) =>
        prev.map((n) => (String(n.board_id) === bKey ? { ...n, is_read: true } : n))
      );
      setByBoardUnread((prev) => ({ ...prev, [bKey]: 0 }));
      setUnreadCount((prev) => Math.max(0, prev - prevBoardCount));
      setByCardUnread((prev) => {
        const next = { ...prev };
        notifications.forEach((n) => {
          if (String(n.board_id) === bKey && n.card_id) {
            delete next[String(n.card_id)];
          }
        });
        return next;
      });
    } catch (err) {
      console.error('Failed to mark board read:', err);
    }
  };

  const markCardAsRead = useCallback(async (cardId, boardId = null) => {
    if (!cardId) return;
    const cKey = String(cardId);
    const prevCardCount = Number(byCardUnread[cKey] || 0);
    if (prevCardCount <= 0) return;

    // Optimistic clear for instant UI feedback
    setByCardUnread((prev) => {
      const next = { ...prev };
      delete next[cKey];
      return next;
    });
    setNotifications((prev) =>
      prev.map((n) => (String(n.card_id) === cKey ? { ...n, is_read: true } : n))
    );
    setUnreadCount((prev) => Math.max(0, prev - prevCardCount));
    if (boardId) {
      const bKey = String(boardId);
      setByBoardUnread((prev) => ({
        ...prev,
        [bKey]: Math.max(0, (prev[bKey] || prevCardCount) - prevCardCount)
      }));
    }

    try {
      await markCardNotificationsAsRead(cardId);
    } catch (err) {
      console.error('Failed to mark card notifications read:', err);
    }
  }, [byCardUnread]);

  const deleteNotificationItem = async (id) => {
    try {
      await apiFetch(`/api/notifications/${id}`, { method: 'DELETE' });
      const target = notifications.find((n) => n.id === id);
      const wasUnread = target && !target.is_read;
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      if (wasUnread) {
        setUnreadCount((prev) => Math.max(0, prev - 1));
        if (target.board_id) {
          const bKey = String(target.board_id);
          setByBoardUnread((prev) => ({
            ...prev,
            [bKey]: Math.max(0, (prev[bKey] || 1) - 1)
          }));
        }
      }
    } catch (err) {
      console.error('Failed to delete notification:', err);
    }
  };

  const clearAllRead = async () => {
    try {
      await apiFetch('/api/notifications/clear/read', { method: 'DELETE' });
      setNotifications((prev) => prev.filter((n) => !n.is_read));
    } catch (err) {
      console.error('Failed to clear read notifications:', err);
    }
  };

  const muteBoard = async (boardId, muteUntil = null) => {
    try {
      await muteTarget('board', boardId, muteUntil);
      setMutes((prev) => ({
        ...prev,
        boards: Array.from(new Set([...prev.boards, Number(boardId)]))
      }));
    } catch (err) {
      console.error('Failed to mute board:', err);
      throw err;
    }
  };

  const unmuteBoard = async (boardId) => {
    try {
      await unmuteTarget('board', boardId);
      setMutes((prev) => ({
        ...prev,
        boards: prev.boards.filter((id) => id !== Number(boardId))
      }));
    } catch (err) {
      console.error('Failed to unmute board:', err);
      throw err;
    }
  };

  const muteCard = async (cardId, muteUntil = null) => {
    try {
      await muteTarget('card', cardId, muteUntil);
      setMutes((prev) => ({
        ...prev,
        cards: Array.from(new Set([...prev.cards, Number(cardId)]))
      }));
    } catch (err) {
      console.error('Failed to mute card:', err);
      throw err;
    }
  };

  const unmuteCard = async (cardId) => {
    try {
      await unmuteTarget('card', cardId);
      setMutes((prev) => ({
        ...prev,
        cards: prev.cards.filter((id) => id !== Number(cardId))
      }));
    } catch (err) {
      console.error('Failed to unmute card:', err);
      throw err;
    }
  };

  const isBoardMuted = (boardId) => {
    return (mutes.boards || []).includes(Number(boardId));
  };

  const isCardMuted = (cardId) => {
    return (mutes.cards || []).includes(Number(cardId));
  };

  return (
    <SocketContext.Provider
      value={{
        socket,
        connected,
        isConnected: connected,
        originId: originIdRef.current,
        notifications,
        unreadCount,
        byBoardUnread,
        byCardUnread,
        byCategoryUnread,
        mutes,
        isBoardMuted,
        isCardMuted,
        markAsRead,
        markAsUnread,
        markAllAsRead,
        markBoardAsRead,
        markCardAsRead,
        deleteNotificationItem,
        clearAllRead,
        muteBoard,
        unmuteBoard,
        muteCard,
        unmuteCard,
        refetchNotifications: fetchNotifications,
        refetchSummary: fetchSummary
      }}
    >
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  const context = useContext(SocketContext);
  return context || FALLBACK_SOCKET_CONTEXT;
}
