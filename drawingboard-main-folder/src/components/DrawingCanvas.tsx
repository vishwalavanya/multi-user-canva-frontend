
import { useEffect, useRef, useCallback } from 'react';
import { useCanvas } from '@/hooks/useCanvas';
import { useGhostCursors } from '@/hooks/useGhostCursors';
import { Toolbar } from './Toolbar';
import { OnlineIndicator } from './OnlineIndicator';
import { GhostCursors } from './GhostCursors';
import { MobileScrollControl } from './MobileScrollControl';
import { UserProfile } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { LogOut, Pencil } from 'lucide-react';

interface DrawingCanvasProps {
  user: UserProfile;
  onLogout: () => void;
}

export function DrawingCanvas({ user, onLogout }: DrawingCanvasProps) {
  const canvasContainerRef = useRef<HTMLDivElement>(null);
  
  const {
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
  } = useCanvas({
    userId: user.uid,
    username: user.username,
    containerRef: canvasContainerRef,
  });

  
  const {
    cursors,
    emitCursorMove,
    emitCursorLeave,
    getCanvasCoordinates,
  } = useGhostCursors({ canvasRef, containerRef: canvasContainerRef });
  const handleCursorMove = useCallback((e: MouseEvent) => {
    const coords = getCanvasCoordinates(e.clientX, e.clientY);
    if (coords) {
      emitCursorMove(coords.x, coords.y, user.username);
    }
  }, [getCanvasCoordinates, emitCursorMove, user.username]);

  
  const handleTouchCursorMove = useCallback((e: TouchEvent) => {
    if (e.touches.length > 0) {
      const touch = e.touches[0];
      const coords = getCanvasCoordinates(touch.clientX, touch.clientY);
      if (coords) {
        emitCursorMove(coords.x, coords.y, user.username);
      }
    }
  }, [getCanvasCoordinates, emitCursorMove, user.username]);


  const handleTouchCursorEnd = useCallback(() => {
    emitCursorLeave();
  }, [emitCursorLeave]);

  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const isMobile = window.innerWidth < 768;

    const MOBILE_CANVAS_WIDTH = 1400;

    const handleResize = () => {
      const container = canvasContainerRef.current;
      if (container && canvas) {
        const currentIsMobile = window.innerWidth < 768;
        const width = currentIsMobile 
          ? MOBILE_CANVAS_WIDTH 
          : (window.visualViewport?.width || container.clientWidth || window.innerWidth);
        const height = window.visualViewport?.height || container.clientHeight || window.innerHeight;
        if (canvas.width !== width || canvas.height !== height) {
          canvas.width = width;
          canvas.height = height;
          initializeCanvas(canvas);
        }
      }
    };
    handleResize();

  
    window.addEventListener('resize', handleResize);
    
  
    window.addEventListener('orientationchange', () => {
  
      setTimeout(handleResize, 100);
    });
    

    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', handleResize);
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', handleResize);
      }
    };
  }, [canvasRef, initializeCanvas]);

  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;


    const handleMouseDown = (e: MouseEvent) => startDrawing(e);
    const handleMouseMove = (e: MouseEvent) => {
      draw(e);
      handleCursorMove(e); 
    };
    const handleMouseUp = (e: MouseEvent) => stopDrawing(e);
    const handleMouseLeave = (e: MouseEvent) => {
      if (e.buttons > 0) stopDrawing(e);
    };


    const handleTouchStart = (e: TouchEvent) => {
      startDrawing(e);
      handleTouchCursorMove(e);
    };
    const handleTouchMove = (e: TouchEvent) => {
      draw(e);
      handleTouchCursorMove(e); 
    };
    const handleTouchEnd = (e: TouchEvent) => {
      stopDrawing(e);
      handleTouchCursorEnd(); 
    };

    // Addings listeners
    canvas.addEventListener('mousedown', handleMouseDown);
    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseup', handleMouseUp);
    canvas.addEventListener('mouseleave', handleMouseLeave);
    canvas.addEventListener('touchstart', handleTouchStart, { passive: false });
    canvas.addEventListener('touchmove', handleTouchMove, { passive: false });
    canvas.addEventListener('touchend', handleTouchEnd, { passive: false });

    return () => {
      canvas.removeEventListener('mousedown', handleMouseDown);
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('mouseup', handleMouseUp);
      canvas.removeEventListener('mouseleave', handleMouseLeave);
      canvas.removeEventListener('touchstart', handleTouchStart);
      canvas.removeEventListener('touchmove', handleTouchMove);
      canvas.removeEventListener('touchend', handleTouchEnd);
    };
  }, [canvasRef, startDrawing, draw, stopDrawing, handleCursorMove, handleTouchCursorMove, handleTouchCursorEnd]);


  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          redo();
        } else {
          undo();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo]);

  return (
    <div className="relative w-full h-screen overflow-hidden bg-canvas">
    
      <header className="absolute top-0 left-0 right-0 z-40 p-2 sm:p-4">
        <div className="flex items-center justify-between gap-2">
          
          <div className="floating-toolbar flex items-center gap-1.5 px-2 py-1.5 sm:px-3 sm:py-2">
            <Pencil className="w-4 h-4 text-primary" />
            <span className="font-semibold text-foreground text-sm hidden sm:inline">DrawBoard</span>
          </div>
          
         
          <OnlineIndicator />
          
        
          <div className="floating-toolbar flex items-center gap-1.5 sm:gap-2 px-2 py-1.5 sm:px-3 sm:py-2">
          
            <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
              <span className="text-xs font-medium text-primary-foreground">
                {user.username.charAt(0).toUpperCase()}
              </span>
            </div>
           
            <span className="text-xs font-medium text-foreground hidden sm:inline max-w-[80px] truncate">
              {user.username}
            </span>
        
            <Button
              variant="ghost"
              size="sm"
              onClick={onLogout}
              className="text-muted-foreground hover:text-foreground p-1 h-auto"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

    
      <div ref={canvasContainerRef} className="canvas-container">
        <canvas
          ref={canvasRef}
          className="touch-none cursor-crosshair"
          style={{
            cursor: tool === 'eraser' ? 'cell' : 'crosshair',
          }}
        />
   
        <GhostCursors cursors={cursors} canvasRef={canvasRef} containerRef={canvasContainerRef} />
      </div>

      
      <MobileScrollControl canvasContainerRef={canvasContainerRef} />

    
      <Toolbar
        tool={tool}
        setTool={setTool}
        color={color}
        setColor={setColor}
        strokeWidth={strokeWidth}
        setStrokeWidth={setStrokeWidth}
        onUndo={undo}
        onRedo={redo}
        onClear={resetCanvas}
        canUndo={canUndo}
        canRedo={canRedo}
      />
    </div>
  );
}
