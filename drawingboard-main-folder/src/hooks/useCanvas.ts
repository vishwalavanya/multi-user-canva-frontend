import { useState, useCallback, useRef, useEffect } from 'react';
import {
  getSocket,
  SOCKET_EVENTS,
  StrokeData,
  StrokeRecord,
  ToolType,
  ShapeToolType,
  emitStrokeStart,
  emitStrokeMove,
  emitStrokeEnd,
  emitUndo as socketEmitUndo,
  emitRedo as socketEmitRedo,
  emitClearCanvas as socketEmitClearCanvas,
} from '@/lib/socket';
import { drawShape, isShapeTool, ShapeType } from '@/lib/shapeUtils';

export type { ToolType };

interface Point {
  x: number;
  y: number;
}

interface UseCanvasOptions {
  userId: string;
  username: string;
  containerRef?: React.RefObject<HTMLDivElement>;
}

interface ShapeStrokeRecord extends StrokeRecord {
  shapeType?: ShapeToolType;
  startPoint?: Point;
  endPoint?: Point;
}

export function useCanvas({ userId, username, containerRef }: UseCanvasOptions) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const contextRef = useRef<CanvasRenderingContext2D | null>(null);

  const [isDrawing, setIsDrawing] = useState(false);
  const [tool, setTool] = useState<ToolType>('brush');
  const [color, setColor] = useState('#000000');
  const [strokeWidth, setStrokeWidth] = useState(3);

  const currentStroke = useRef<Point[]>([]);
  const startPoint = useRef<Point | null>(null);
  const currentStrokeId = useRef<string>('');

  const canvasSnapshot = useRef<ImageData | null>(null);
  const strokeHistory = useRef<ShapeStrokeRecord[]>([]);

  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  const generateId = () =>
    `${userId}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  const initializeCanvas = useCallback((canvas: HTMLCanvasElement) => {
    canvasRef.current = canvas;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      contextRef.current = ctx;

      if (strokeHistory.current.length > 0) {
        redrawAllStrokes(ctx, strokeHistory.current);
      }
    }

    return ctx;
  }, []);

  const drawSingleStroke = useCallback(
    (ctx: CanvasRenderingContext2D, stroke: ShapeStrokeRecord) => {
      ctx.save();

      ctx.strokeStyle = stroke.tool === 'eraser' ? '#FFFFFF' : stroke.color;
      ctx.lineWidth = stroke.strokeWidth;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (stroke.tool === 'eraser') {
        ctx.globalCompositeOperation = 'destination-out';
      }

      const shapeType =
        stroke.shapeType ||
        (isShapeTool(stroke.tool) ? (stroke.tool as ShapeType) : undefined);

      if (shapeType && stroke.startPoint && stroke.endPoint) {
        drawShape(
          ctx,
          shapeType,
          stroke.startPoint,
          stroke.endPoint,
          stroke.color,
          stroke.strokeWidth
        );
      } else if (stroke.points && stroke.points.length >= 2) {
        ctx.beginPath();
        ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
        for (let i = 1; i < stroke.points.length; i++) {
          ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
        }
        ctx.stroke();
      }

      ctx.restore();
    },
    []
  );

  const redrawAllStrokes = useCallback(
    (ctx: CanvasRenderingContext2D, strokes: ShapeStrokeRecord[]) => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      strokes.forEach((stroke) => drawSingleStroke(ctx, stroke));
    },
    [drawSingleStroke]
  );

  const redrawFromHistory = useCallback(
    (strokes: StrokeRecord[]) => {
      const ctx = contextRef.current;
      if (!ctx) return;

      const normalized: ShapeStrokeRecord[] = strokes.map((stroke) => {
        const s: any = stroke;

        if (s.shapeType || isShapeTool(s.tool)) {
          let start: Point | undefined;
          let end: Point | undefined;

          if (typeof s.startX === 'number') {
            start = { x: s.startX, y: s.startY };
            end = { x: s.endX, y: s.endY };
          } else if (s.startPoint && s.endPoint) {
            start = s.startPoint;
            end = s.endPoint;
          }

          if (start && end) {
            return {
              ...stroke,
              shapeType: s.shapeType || s.tool,
              startPoint: start,
              endPoint: end,
            };
          }
        }

        return stroke as ShapeStrokeRecord;
      });

      strokeHistory.current = normalized;
      redrawAllStrokes(ctx, strokeHistory.current);
    },
    [redrawAllStrokes]
  );

  const getScrollOffset = useCallback(() => {
    const container = containerRef?.current;
    return {
      scrollLeft: container?.scrollLeft || 0,
      scrollTop: container?.scrollTop || 0,
    };
  }, [containerRef]);

  const getCoordinates = useCallback(
    (event: MouseEvent | TouchEvent): Point => {
      const canvas = canvasRef.current;
      if (!canvas) return { x: 0, y: 0 };

      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const { scrollLeft, scrollTop } = getScrollOffset();

      if ('touches' in event && event.touches.length > 0) {
        return {
          x: (event.touches[0].clientX - rect.left) * scaleX + scrollLeft * scaleX,
          y: (event.touches[0].clientY - rect.top) * scaleY + scrollTop * scaleY,
        };
      }

      const e = event as MouseEvent;
      return {
        x: (e.clientX - rect.left) * scaleX + scrollLeft * scaleX,
        y: (e.clientY - rect.top) * scaleY + scrollTop * scaleY,
      };
    },
    [getScrollOffset]
  );

  const startDrawing = useCallback(
    (event: MouseEvent | TouchEvent) => {
      event.preventDefault();

      const point = getCoordinates(event);
      const ctx = contextRef.current;
      const canvas = canvasRef.current;
      if (!ctx || !canvas) return;

      setIsDrawing(true);
      startPoint.current = point;
      currentStrokeId.current = generateId();

      emitStrokeStart({
        id: currentStrokeId.current,
        x: point.x,
        y: point.y,
        color,
        strokeWidth,
        tool,
        userId,
        username,
      });

      if (isShapeTool(tool)) {
        canvasSnapshot.current = ctx.getImageData(0, 0, canvas.width, canvas.height);
        return;
      }

      currentStroke.current = [point];
      ctx.beginPath();
      ctx.moveTo(point.x, point.y);
    },
    [getCoordinates, tool, color, strokeWidth, userId, username]
  );

  const draw = useCallback(
    (event: MouseEvent | TouchEvent) => {
      if (!isDrawing) return;
      event.preventDefault();

      const point = getCoordinates(event);
      const ctx = contextRef.current;
      const canvas = canvasRef.current;
      if (!ctx || !canvas) return;

      if (isShapeTool(tool)) {
        if (canvasSnapshot.current) {
          ctx.putImageData(canvasSnapshot.current, 0, 0);
        }
        if (startPoint.current) {
          drawShape(ctx, tool as ShapeType, startPoint.current, point, color, strokeWidth);
        }
        return;
      }

      currentStroke.current.push(point);

      emitStrokeMove({
        id: currentStrokeId.current,
        x: point.x,
        y: point.y,
        color,
        strokeWidth,
        tool,
        userId,
        username,
      });

      ctx.save();
      ctx.strokeStyle = tool === 'eraser' ? '#FFFFFF' : color;
      ctx.lineWidth = strokeWidth;
      if (tool === 'eraser') ctx.globalCompositeOperation = 'destination-out';
      ctx.lineTo(point.x, point.y);
      ctx.stroke();
      ctx.restore();
    },
    [isDrawing, getCoordinates, tool, color, strokeWidth, userId, username]
  );

  const stopDrawing = useCallback(
    (event: MouseEvent | TouchEvent) => {
      if (!isDrawing) return;
      event.preventDefault();

      const point =
        'changedTouches' in event
          ? getCoordinatesFromTouch(event as TouchEvent)
          : getCoordinates(event);

      const ctx = contextRef.current;
      const canvas = canvasRef.current;
      if (!ctx || !canvas) return;

      if (isShapeTool(tool) && startPoint.current) {
        if (canvasSnapshot.current) {
          ctx.putImageData(canvasSnapshot.current, 0, 0);
        }

        drawShape(ctx, tool as ShapeType, startPoint.current, point, color, strokeWidth);

        emitStrokeEnd({
          id: currentStrokeId.current,
          x: point.x,
          y: point.y,
          color,
          strokeWidth,
          tool,
          userId,
          username,
          shapeType: tool as ShapeToolType,
          startX: startPoint.current.x,
          startY: startPoint.current.y,
          endX: point.x,
          endY: point.y,
        });

        strokeHistory.current.push({
          id: currentStrokeId.current,
          points: [],
          color,
          strokeWidth,
          tool,
          userId,
          username,
          shapeType: tool as ShapeToolType,
          startPoint: startPoint.current,
          endPoint: point,
        });

        setCanUndo(true);
        setCanRedo(false);
        canvasSnapshot.current = null;
      } else {
        emitStrokeEnd({
          id: currentStrokeId.current,
          x: point.x,
          y: point.y,
          color,
          strokeWidth,
          tool,
          userId,
          username,
        });

        strokeHistory.current.push({
          id: currentStrokeId.current,
          points: [...currentStroke.current],
          color,
          strokeWidth,
          tool,
          userId,
          username,
        });

        setCanUndo(true);
        setCanRedo(false);
      }

      setIsDrawing(false);
      currentStroke.current = [];
      startPoint.current = null;
      currentStrokeId.current = '';
    },
    [isDrawing, getCoordinates, tool, color, strokeWidth, userId, username]
  );

  const getCoordinatesFromTouch = (event: TouchEvent): Point => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    const touch = event.changedTouches[0] || event.touches[0];
    if (!touch) return { x: 0, y: 0 };

    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const { scrollLeft, scrollTop } = getScrollOffset();

    return {
      x: (touch.clientX - rect.left) * scaleX + scrollLeft * scaleX,
      y: (touch.clientY - rect.top) * scaleY + scrollTop * scaleY,
    };
  };

  const undo = useCallback(() => {
    socketEmitUndo();
  }, []);

  const redo = useCallback(() => {
    socketEmitRedo();
  }, []);

  const resetCanvas = useCallback(() => {
    socketEmitClearCanvas();
  }, []);

  useEffect(() => {
    const socket = getSocket();

    const handleCanvasSync = (strokes: StrokeRecord[]) => {
      redrawFromHistory(strokes);
      setCanUndo(strokes.length > 0);
    };

    const handleCanvasReset = (strokes: StrokeRecord[]) => {
      redrawFromHistory(strokes);
      setCanUndo(strokes.length > 0);
      setCanRedo(false);
    };

    socket.on(SOCKET_EVENTS.CANVAS_SYNC, handleCanvasSync);
    socket.on(SOCKET_EVENTS.CANVAS_RESET, handleCanvasReset);

    return () => {
      socket.off(SOCKET_EVENTS.CANVAS_SYNC, handleCanvasSync);
      socket.off(SOCKET_EVENTS.CANVAS_RESET, handleCanvasReset);
    };
  }, [redrawFromHistory]);

  return {
    canvasRef,
    initializeCanvas,
    startDrawing,
    draw,
    stopDrawing,
    tool,
    setTool,
    color,
    setColor,
    strokeWidth,
    setStrokeWidth,
    undo,
    redo,
    resetCanvas,
    canUndo,
    canRedo,
  };
}
