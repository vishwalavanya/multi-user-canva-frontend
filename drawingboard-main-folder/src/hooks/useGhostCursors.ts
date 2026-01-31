

import { useState, useEffect, useCallback, useRef } from 'react';
import { getSocket, SOCKET_EVENTS, CursorData } from '@/lib/socket';

export interface GhostCursor {
  socketId: string;
  username: string;
  x: number;
  y: number;
}

interface UseGhostCursorsOptions {
  canvasRef: React.RefObject<HTMLCanvasElement>;
  containerRef: React.RefObject<HTMLDivElement>;
}

export function useGhostCursors({ canvasRef, containerRef }: UseGhostCursorsOptions) {
  const [cursors, setCursors] = useState<Map<string, GhostCursor>>(new Map());
  const socketRef = useRef(getSocket());

  
  const emitCursorMove = useCallback((x: number, y: number, username: string) => {
    socketRef.current.emit(SOCKET_EVENTS.CURSOR_MOVE, { x, y, username });
  }, []);

  
  const emitCursorLeave = useCallback(() => {
    socketRef.current.emit(SOCKET_EVENTS.CURSOR_LEAVE);
  }, []);


  const getScrollOffset = useCallback(() => {
    const container = containerRef.current;
    return {
      scrollLeft: container?.scrollLeft || 0,
      scrollTop: container?.scrollTop || 0,
    };
  }, [containerRef]);

  
  const getCanvasCoordinates = useCallback((clientX: number, clientY: number): { x: number; y: number } | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const { scrollLeft, scrollTop } = getScrollOffset();

    
    return {
      x: (clientX - rect.left) * scaleX + scrollLeft * scaleX,
      y: (clientY - rect.top) * scaleY + scrollTop * scaleY,
    };
  }, [canvasRef, getScrollOffset]);

 
  useEffect(() => {
    const socket = socketRef.current;

    
    const handleCursorUpdate = (data: CursorData) => {
  
      if (data.socketId === socket.id) return;

      setCursors((prev) => {
        const next = new Map(prev);
        next.set(data.socketId, {
          socketId: data.socketId,
          username: data.username,
          x: data.x,
          y: data.y,
        });
        return next;
      });
    };

 
    const handleCursorRemove = (socketId: string) => {
      setCursors((prev) => {
        const next = new Map(prev);
        next.delete(socketId);
        return next;
      });
    };

   
    socket.on(SOCKET_EVENTS.CURSOR_UPDATE, handleCursorUpdate);
    socket.on(SOCKET_EVENTS.CURSOR_REMOVE, handleCursorRemove);

    return () => {
      socket.off(SOCKET_EVENTS.CURSOR_UPDATE, handleCursorUpdate);
      socket.off(SOCKET_EVENTS.CURSOR_REMOVE, handleCursorRemove);
    };
  }, []);

  return {
    cursors: Array.from(cursors.values()),
    emitCursorMove,
    emitCursorLeave,
    getCanvasCoordinates,
    getScrollOffset,
  };
}
