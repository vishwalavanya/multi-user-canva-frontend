import { io, Socket } from 'socket.io-client';

// Backend socket server URL here it will
const SOCKET_SERVER_URL = 'https://drawingbackend-1-production.up.railway.app';

export interface DrawingPoint {
  x: number;
  y: number;
}

export type ToolType =
  | 'brush'
  | 'eraser'
  | 'rectangle'
  | 'square'
  | 'circle'
  | 'triangle'
  | 'pentagon'
  | 'hexagon'
  | 'star'
  | 'diamond'
  | 'line'
  | 'arrow'
  | 'ellipse'
  | 'heart';

export type ShapeToolType = Exclude<ToolType, 'brush' | 'eraser'>;

export interface StrokeData {
  id?: string;
  x: number;
  y: number;
  color: string;
  strokeWidth: number;
  tool: ToolType;
  userId: string;
  username: string;
  shapeType?: ShapeToolType;
  startX?: number;
  startY?: number;
  endX?: number;
  endY?: number;
}

export interface StrokeRecord {
  id: string;
  points: DrawingPoint[];
  color: string;
  strokeWidth: number;
  tool: ToolType;
  userId: string;
  username: string;
  shapeType?: ShapeToolType;
  startPoint?: DrawingPoint;
  endPoint?: DrawingPoint;
}

export const SOCKET_EVENTS = {
  USER_JOIN: 'user:join',
  STROKE_START: 'stroke:start',
  STROKE_MOVE: 'stroke:move',
  STROKE_END: 'stroke:end',
  UNDO: 'undo',
  REDO: 'redo',
  CURSOR_MOVE: 'cursor:move',
  CURSOR_LEAVE: 'cursor:leave',
  CURSOR_UPDATE: 'cursor:update',
  CLEAR_CANVAS: 'clear:canvas',

  USERS_UPDATE: 'users:update',
  CANVAS_SYNC: 'canvas:sync',
  CANVAS_RESET: 'canvas:reset',
  CURSOR_REMOVE: 'cursor:remove',
} as const;

export interface CursorData {
  socketId: string;
  username: string;
  x: number;
  y: number;
}

let socket: Socket | null = null;

// Creating  socket connection here
export function getSocket(): Socket {
  if (!socket) {
    socket = io(SOCKET_SERVER_URL, {
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
      timeout: 20000,
      transports: ['websocket', 'polling'],
    });

    socket.on('connect', () => {
      console.log('Socket connected:', socket?.id);
    });

    socket.on('disconnect', (reason) => {
      console.log('Socket disconnected:', reason);
    });

    socket.on('connect_error', (error) => {
      console.error('Socket error:', error.message);
    });
  }

  return socket;
}

// Disconnecting socket completely here
export function disconnectSocket(): void {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

// Notify server when user joins again or new user joins 
export function emitUserJoin(username: string): void {
  const s = getSocket();
  s.emit(SOCKET_EVENTS.USER_JOIN, username);
}

// Emit drawing startting
export function emitStrokeStart(data: StrokeData): void {
  getSocket().emit(SOCKET_EVENTS.STROKE_START, data);
}

// Emit drawing move 
export function emitStrokeMove(data: StrokeData): void {
  getSocket().emit(SOCKET_EVENTS.STROKE_MOVE, data);
}

// Emit drawing end
export function emitStrokeEnd(data: StrokeData): void {
  getSocket().emit(SOCKET_EVENTS.STROKE_END, data);
}

// Undo  action
export function emitUndo(): void {
  getSocket().emit(SOCKET_EVENTS.UNDO);
}

// Redo last undone action
export function emitRedo(): void {
  getSocket().emit(SOCKET_EVENTS.REDO);
}

// Clear entire canvas for everyone if any one of them click delete button
export function emitClearCanvas(): void {
  const s = getSocket();
  s.emit(SOCKET_EVENTS.CLEAR_CANVAS);
}
