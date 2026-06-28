import { useEffect, useState, useCallback } from 'react';
import { getSocket, joinItineraryRoom, leaveItineraryRoom, emitPresence } from '@/lib/socket';
import { useAuth } from './useAuth';

interface Collaborator {
  userId: string;
  displayName: string;
  avatar?: string;
  isEditing?: boolean;
}

export function useCollaboration(itineraryId?: string) {
  const { user } = useAuth();
  const [onlineCollaborators, setOnlineCollaborators] = useState<Collaborator[]>([]);
  const [editingUsers, setEditingUsers] = useState<string[]>([]);

  useEffect(() => {
    if (!itineraryId || !user) return;

    const socket = getSocket();
    if (!socket.connected) return;

    joinItineraryRoom(itineraryId);

    const handlePresenceUpdate = (data: { userId: string; displayName: string; avatar?: string; isEditing?: boolean }) => {
      setOnlineCollaborators((prev) => {
        const existing = prev.findIndex((c) => c.userId === data.userId);
        if (existing >= 0) {
          const updated = [...prev];
          updated[existing] = { ...updated[existing], ...data };
          return updated;
        }
        return [...prev, data];
      });
    };

    const handleUserDisconnected = (data: { userId: string }) => {
      setOnlineCollaborators((prev) => prev.filter((c) => c.userId !== data.userId));
      setEditingUsers((prev) => prev.filter((id) => id !== data.userId));
    };

    const handleEditingChange = (data: { userId: string; isEditing: boolean }) => {
      setEditingUsers((prev) => {
        if (data.isEditing) {
          return prev.includes(data.userId) ? prev : [...prev, data.userId];
        }
        return prev.filter((id) => id !== data.userId);
      });
    };

    socket.on('presence:update', handlePresenceUpdate);
    socket.on('user:disconnected', handleUserDisconnected);
    socket.on('editing:change', handleEditingChange);

    emitPresence({
      itineraryId,
      userId: user.id,
      displayName: user.displayName,
      avatar: user.avatar,
    });

    return () => {
      leaveItineraryRoom(itineraryId);
      socket.off('presence:update', handlePresenceUpdate);
      socket.off('user:disconnected', handleUserDisconnected);
      socket.off('editing:change', handleEditingChange);
    };
  }, [itineraryId, user]);

  const setEditing = useCallback(
    (isEditing: boolean) => {
      if (!itineraryId || !user) return;
      emitPresence({
        itineraryId,
        userId: user.id,
        displayName: user.displayName,
        avatar: user.avatar,
      });
      const socket = getSocket();
      socket.emit('editing:change', { itineraryId, userId: user.id, isEditing });
    },
    [itineraryId, user]
  );

  return {
    onlineCollaborators,
    editingUsers,
    setEditing,
    isSomeoneEditing: editingUsers.length > 0,
  };
}
