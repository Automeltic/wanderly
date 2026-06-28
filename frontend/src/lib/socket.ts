import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export function getSocket(token?: string): Socket {
  if (!socket) {
    socket = io(`${process.env.NEXT_PUBLIC_WS_URL}/collaboration`, {
      autoConnect: false,
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      auth: token ? { token } : undefined,
      transports: ['websocket', 'polling'],
    });

    socket.on('connect_error', (err) => {
      console.error('Socket connection error:', err.message);
    });

    socket.on('reconnect_attempt', (attempt) => {
      console.log(`Socket reconnection attempt ${attempt}`);
    });
  }

  return socket;
}

export function connectSocket(token: string): Socket {
  const s = getSocket(token);
  if (!s.connected) {
    s.auth = { token };
    s.connect();
  }
  return s;
}

export function disconnectSocket(): void {
  if (socket?.connected) {
    socket.disconnect();
  }
}

export function joinItineraryRoom(itineraryId: string): void {
  socket?.emit('join:itinerary', { itineraryId });
}

export function leaveItineraryRoom(itineraryId: string): void {
  socket?.emit('leave:itinerary', { itineraryId });
}

export function emitActivityReorder(data: {
  itineraryId: string;
  dayId: string;
  activityId: string;
  newOrder: number;
}): void {
  socket?.emit('activity:reorder', data);
}

export function emitActivityUpdate(data: {
  itineraryId: string;
  activityId: string;
  changes: Record<string, unknown>;
}): void {
  socket?.emit('activity:update', data);
}

export function emitPresence(data: {
  itineraryId: string;
  userId: string;
  displayName: string;
  avatar?: string;
}): void {
  socket?.emit('presence:update', data);
}
