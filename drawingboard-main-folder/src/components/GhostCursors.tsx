import { GhostCursor } from '@/hooks/useGhostCursors';

interface GhostCursorsProps {
  cursors: GhostCursor[];
  canvasRef: React.RefObject<HTMLCanvasElement>;
  containerRef: React.RefObject<HTMLDivElement>;
}

export function GhostCursors({ cursors, canvasRef, containerRef }: GhostCursorsProps) {
  if (!canvasRef.current || cursors.length === 0) return null;

  const canvas = canvasRef.current;
  const rect = canvas.getBoundingClientRect();
  
  
  const scrollLeft = containerRef.current?.scrollLeft || 0;
  const scrollTop = containerRef.current?.scrollTop || 0;
  
  
  const scaleX = rect.width / canvas.width;
  const scaleY = rect.height / canvas.height;
  

  const containerWidth = containerRef.current?.clientWidth || window.innerWidth;

  return (
    <div 
      className="absolute inset-0 pointer-events-none z-30"
      aria-hidden="true"
    >
      {cursors.map((cursor) => {
  
        const screenX = (cursor.x - scrollLeft) * scaleX;
        const screenY = (cursor.y - scrollTop) * scaleY;
        
      
        const isNearRightEdge = screenX > containerWidth - 150;

        return (
          <div
            key={cursor.socketId}
            className="absolute"
            style={{
              transform: `translate(${screenX}px, ${screenY}px)`,
              transition: 'transform 50ms linear',
              willChange: 'transform',
            }}
          >
           
            <svg
              width="20"
              height="24"
              viewBox="0 0 20 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              style={{
                filter: 'drop-shadow(1px 2px 3px rgba(0,0,0,0.4))',
              }}
            >
              <path
                d="M1 1L1 19L5.5 14.5L9 22L12 21L8.5 13.5L15 13.5L1 1Z"
                fill="#000000"
                stroke="#000000"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <path
                d="M3 4L3 15L6 12L9.5 19.5L10.5 19L7 11.5L12.5 11.5L3 4Z"
                fill="#1a1a1a"
              />
            </svg>
            
            <div 
              className="absolute flex items-center"
              style={{
                left: isNearRightEdge ? 'auto' : '20px',
                right: isNearRightEdge ? '25px' : 'auto',
                top: '20px',
                filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))',
              }}
            >
              <div className="relative">
                <div 
                  className="px-2 py-1 rounded-md text-xs font-semibold whitespace-nowrap"
                  style={{
                    background: 'linear-gradient(135deg, #1a1a1a 0%, #000000 100%)',
                    color: '#ffffff',
                    maxWidth: '120px',
                    letterSpacing: '0.02em',
                  }}
                >
                  <span className="truncate block">{cursor.username}</span>
                </div>
                
                <div 
                  className="absolute top-1/2 -translate-y-1/2 w-0 h-0"
                  style={{
                    left: isNearRightEdge ? 'auto' : '-4px',
                    right: isNearRightEdge ? '-4px' : 'auto',
                    borderTop: '4px solid transparent',
                    borderBottom: '4px solid transparent',
                    borderLeft: isNearRightEdge ? '5px solid #1a1a1a' : 'none',
                    borderRight: isNearRightEdge ? 'none' : '5px solid #1a1a1a',
                  }}
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
