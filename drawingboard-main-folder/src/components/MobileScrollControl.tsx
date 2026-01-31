

import { useRef, useCallback, useState, useEffect } from 'react';
import { MoveHorizontal, ChevronLeft, ChevronRight } from 'lucide-react';

interface MobileScrollControlProps {
  canvasContainerRef: React.RefObject<HTMLDivElement>;
}

export function MobileScrollControl({ canvasContainerRef }: MobileScrollControlProps) {
  const sliderRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  
  
  const CANVAS_WIDTH = 1400;
  
  
  useEffect(() => {
    const container = canvasContainerRef.current;
    if (!container) return;
    
    const handleScroll = () => {
      const maxScroll = container.scrollWidth - container.clientWidth;
      if (maxScroll > 0) {
        setScrollProgress(container.scrollLeft / maxScroll);
      }
    };
    
    container.addEventListener('scroll', handleScroll);
    return () => container.removeEventListener('scroll', handleScroll);
  }, [canvasContainerRef]);
  
  
  const scrollTo = useCallback((progress: number) => {
    const container = canvasContainerRef.current;
    if (!container) return;
    
    const clampedProgress = Math.max(0, Math.min(1, progress));
    const maxScroll = container.scrollWidth - container.clientWidth;
    container.scrollLeft = maxScroll * clampedProgress;
    setScrollProgress(clampedProgress);
  }, [canvasContainerRef]);
  
  
  const handleDrag = useCallback((clientX: number) => {
    const track = trackRef.current;
    if (!track) return;
    
    const rect = track.getBoundingClientRect();
    const progress = (clientX - rect.left) / rect.width;
    scrollTo(progress);
  }, [scrollTo]);
  
  
  const handleStart = useCallback((e: React.TouchEvent | React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
    
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    handleDrag(clientX);
  }, [handleDrag]);
  
  const handleMove = useCallback((e: TouchEvent | MouseEvent) => {
    if (!isDragging) return;
    e.preventDefault();
    
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    handleDrag(clientX);
  }, [isDragging, handleDrag]);
  
  const handleEnd = useCallback(() => {
    setIsDragging(false);
  }, []);
  

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('touchmove', handleMove, { passive: false });
      window.addEventListener('mousemove', handleMove);
      window.addEventListener('touchend', handleEnd);
      window.addEventListener('mouseup', handleEnd);
    }
    
    return () => {
      window.removeEventListener('touchmove', handleMove);
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('touchend', handleEnd);
      window.removeEventListener('mouseup', handleEnd);
    };
  }, [isDragging, handleMove, handleEnd]);
  
 
  const scrollLeft = () => scrollTo(scrollProgress - 0.2);
  const scrollRight = () => scrollTo(scrollProgress + 0.2);
  
  return (
    <div className="md:hidden absolute bottom-[calc(8rem+env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-sm">
      <div className="floating-toolbar flex items-center gap-2 px-3 py-2">
        
        <button
          onClick={scrollLeft}
          className="p-1.5 rounded-md bg-primary/10 hover:bg-primary/20 text-primary active:scale-95 transition-all"
          aria-label="Scroll left"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        
    
        <div 
          ref={trackRef}
          className="flex-1 h-8 relative cursor-pointer"
          onTouchStart={handleStart}
          onMouseDown={handleStart}
        >
          
          <div className="absolute inset-y-2 inset-x-0 bg-primary/20 rounded-full" />
          
          
          <div 
            className="absolute inset-y-2 left-0 bg-primary/30 rounded-full transition-all duration-75"
            style={{ width: `${scrollProgress * 100}%` }}
          />
          
          
          <div
            ref={sliderRef}
            className={`absolute top-1/2 -translate-y-1/2 w-10 h-6 bg-primary rounded-full 
              flex items-center justify-center shadow-md transition-transform
              ${isDragging ? 'scale-110' : ''}`}
            style={{ left: `calc(${scrollProgress * 100}% - 20px)`, marginLeft: '10px', marginRight: '10px' }}
          >
            <MoveHorizontal className="w-4 h-4 text-primary-foreground" />
          </div>
        </div>
        
      
        <button
          onClick={scrollRight}
          className="p-1.5 rounded-md bg-primary/10 hover:bg-primary/20 text-primary active:scale-95 transition-all"
          aria-label="Scroll right"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
      
    
      <p className="text-center text-[10px] text-muted-foreground mt-1">
        Drag to scroll canvas
      </p>
    </div>
  );
}
