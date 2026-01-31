import { useState, forwardRef } from 'react';
import { ToolType } from '@/hooks/useCanvas';
import {
  Pencil,
  Eraser,
  Square,
  Circle,
  Undo2,
  Redo2,
  Trash2,
  Minus,
  Palette,
  ChevronDown,
  Triangle,
  Pentagon,
  Hexagon,
  Star,
  Diamond,
  ArrowRight,
  Heart,
  Slash,
} from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

interface ToolbarProps {
  tool: ToolType;
  setTool: (tool: ToolType) => void;
  color: string;
  setColor: (color: string) => void;
  strokeWidth: number;
  setStrokeWidth: (width: number) => void;
  onUndo: () => void;
  onRedo: () => void;
  onClear: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

const PRESET_COLORS = [
  '#000000',
  '#FF3B30',
  '#FF9500',
  '#FFCC00',
  '#34C759',
  '#007AFF',
  '#5856D6',
  '#AF52DE',
];

const STROKE_WIDTHS = [2, 4, 8, 12];

interface ShapeToolConfig {
  id: ToolType;
  icon: React.ReactNode;
  label: string;
}

const SHAPE_TOOLS: ShapeToolConfig[] = [
  { id: 'rectangle', icon: <Square className="w-5 h-5" />, label: 'Rectangle' },
  { id: 'square', icon: <SquareIcon className="w-5 h-5" />, label: 'Square' },
  { id: 'circle', icon: <Circle className="w-5 h-5" />, label: 'Circle' },
  { id: 'ellipse', icon: <EllipseIcon className="w-5 h-5" />, label: 'Ellipse' },
  { id: 'triangle', icon: <Triangle className="w-5 h-5" />, label: 'Triangle' },
  { id: 'pentagon', icon: <Pentagon className="w-5 h-5" />, label: 'Pentagon' },
  { id: 'hexagon', icon: <Hexagon className="w-5 h-5" />, label: 'Hexagon' },
  { id: 'star', icon: <Star className="w-5 h-5" />, label: 'Star' },
  { id: 'diamond', icon: <Diamond className="w-5 h-5" />, label: 'Diamond' },
  { id: 'line', icon: <Slash className="w-5 h-5" />, label: 'Line' },
  { id: 'arrow', icon: <ArrowRight className="w-5 h-5" />, label: 'Arrow' },
  { id: 'heart', icon: <Heart className="w-5 h-5" />, label: 'Heart' },
];

const BASIC_TOOLS = ['brush', 'eraser'] as const;

interface ToolButtonProps {
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  label: string;
  children: React.ReactNode;
  variant?: 'default' | 'danger';
}

const ToolButtonInner = forwardRef<HTMLButtonElement, ToolButtonProps>(
  ({ onClick, active, disabled, label, children, variant = 'default', ...props }, ref) => (
    <button
      ref={ref}
      onClick={onClick}
      disabled={disabled}
      className={`tool-btn ${active ? 'active' : ''} ${
        disabled ? 'opacity-30 cursor-not-allowed' : ''
      } ${variant === 'danger' ? 'hover:bg-destructive hover:text-destructive-foreground' : ''}`}
      aria-label={label}
      aria-pressed={active}
      {...props}
    >
      {children}
    </button>
  )
);
ToolButtonInner.displayName = 'ToolButtonInner';

const ToolButton = ({ label, ...props }: ToolButtonProps) => (
  <Tooltip>
    <TooltipTrigger asChild>
      <ToolButtonInner label={label} {...props} />
    </TooltipTrigger>
    <TooltipContent side="top">
      <p>{label}</p>
    </TooltipContent>
  </Tooltip>
);

interface ColorButtonProps {
  presetColor: string;
  currentColor: string;
  onClick: () => void;
}

const ColorButtonInner = forwardRef<HTMLButtonElement, ColorButtonProps>(
  ({ presetColor, currentColor, onClick, ...props }, ref) => (
    <button
      ref={ref}
      onClick={onClick}
      className={`w-6 h-6 rounded-full transition-transform hover:scale-110 flex-shrink-0 ${
        currentColor === presetColor ? 'ring-2 ring-primary ring-offset-2' : ''
      }`}
      style={{ backgroundColor: presetColor }}
      aria-label={`Color ${presetColor}`}
      aria-pressed={currentColor === presetColor}
      {...props}
    />
  )
);
ColorButtonInner.displayName = 'ColorButtonInner';

function SquareIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <rect x="4" y="4" width="16" height="16" />
    </svg>
  );
}

function EllipseIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <ellipse cx="12" cy="12" rx="10" ry="6" />
    </svg>
  );
}

function getShapeConfig(tool: ToolType): ShapeToolConfig | undefined {
  return SHAPE_TOOLS.find(s => s.id === tool);
}

function isShapeTool(tool: ToolType): boolean {
  return SHAPE_TOOLS.some(s => s.id === tool);
}

export function Toolbar({
  tool,
  setTool,
  color,
  setColor,
  strokeWidth,
  setStrokeWidth,
  onUndo,
  onRedo,
  onClear,
  canUndo,
  canRedo,
}: ToolbarProps) {
  const [shapeDropdownOpen, setShapeDropdownOpen] = useState(false);

  const currentShapeConfig = getShapeConfig(tool);
  const isCurrentToolShape = isShapeTool(tool);

  const handleShapeSelect = (shapeId: ToolType) => {
    setTool(shapeId);
    setShapeDropdownOpen(false);
  };

  return (
    <div className="absolute bottom-[max(1rem,env(safe-area-inset-bottom))] md:bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-1rem)] md:w-auto max-w-[calc(100%-1rem)]">
      <div className="hidden md:flex floating-toolbar items-center gap-1 p-2">
        <div className="flex items-center gap-1 pr-3 border-r border-border">
          <ToolButton onClick={() => setTool('brush')} active={tool === 'brush'} label="Brush">
            <Pencil className="w-5 h-5" />
          </ToolButton>
          <ToolButton onClick={() => setTool('eraser')} active={tool === 'eraser'} label="Eraser">
            <Eraser className="w-5 h-5" />
          </ToolButton>
        </div>

        <div className="flex items-center gap-1 px-3 border-r border-border">
          <ToolButton
            onClick={() => setTool(currentShapeConfig?.id || 'rectangle')}
            active={isCurrentToolShape}
            label={currentShapeConfig?.label || 'Rectangle'}
          >
            {currentShapeConfig?.icon || <Square className="w-5 h-5" />}
          </ToolButton>

          <button
            className="tool-btn flex items-center justify-center p-1"
            aria-label="More shapes"
            onClick={(e) => {
              e.stopPropagation();
              setShapeDropdownOpen(prev => !prev);
            }}
          >
            <ChevronDown className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-1 px-3 border-r border-border">
          {PRESET_COLORS.map((presetColor) => (
            <ColorButtonInner
              key={presetColor}
              presetColor={presetColor}
              currentColor={color}
              onClick={() => setColor(presetColor)}
            />
          ))}

          <Tooltip>
            <TooltipTrigger asChild>
              <label className="relative cursor-pointer">
                <input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
                <div
                  className="w-6 h-6 rounded-full border-2 border-dashed border-muted-foreground hover:border-foreground transition-colors"
                  style={{ backgroundColor: color }}
                />
              </label>
            </TooltipTrigger>
            <TooltipContent side="top">
              <p>Custom color</p>
            </TooltipContent>
          </Tooltip>
        </div>

        <div className="flex items-center gap-1 px-3 border-r border-border">
          {STROKE_WIDTHS.map((width) => (
            <ToolButton
              key={width}
              onClick={() => setStrokeWidth(width)}
              active={strokeWidth === width}
              label={`${width}px`}
            >
              <Minus className="text-current" style={{ strokeWidth: width }} />
            </ToolButton>
          ))}
        </div>

        <div className="flex items-center gap-1 px-3 border-r border-border">
          <ToolButton onClick={onUndo} disabled={!canUndo} label="Undo (Ctrl+Z)">
            <Undo2 className="w-5 h-5" />
          </ToolButton>
          <ToolButton onClick={onRedo} disabled={!canRedo} label="Redo (Ctrl+Shift+Z)">
            <Redo2 className="w-5 h-5" />
          </ToolButton>
        </div>

        <ToolButton onClick={onClear} label="Clear canvas" variant="danger">
          <Trash2 className="w-5 h-5" />
        </ToolButton>
      </div>

      <div className="md:hidden floating-toolbar flex flex-col gap-1.5 p-2 pb-3">
        <div className="flex flex-wrap items-center gap-1">
          <ToolButton onClick={() => setTool('brush')} active={tool === 'brush'} label="Brush">
            <Pencil className="w-5 h-5" />
          </ToolButton>

          <ToolButton onClick={() => setTool('eraser')} active={tool === 'eraser'} label="Eraser">
            <Eraser className="w-5 h-5" />
          </ToolButton>

          <button
            className={`tool-btn flex items-center gap-0.5 ${isCurrentToolShape ? 'active' : ''}`}
            aria-label="Shape tools"
            onClick={(e) => {
              e.stopPropagation();
              setShapeDropdownOpen(prev => !prev);
            }}
          >
            {currentShapeConfig?.icon || <Square className="w-5 h-5" />}
            <ChevronDown className="w-3 h-3" />
          </button>

          <Popover>
            <PopoverTrigger asChild>
              <button className="tool-btn flex items-center gap-1" aria-label="Choose color">
                <div
                  className="w-5 h-5 rounded-full border border-border"
                  style={{ backgroundColor: color }}
                />
                <Palette className="w-4 h-4" />
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-2 bg-popover z-[100]" side="top">
              <div className="grid grid-cols-4 gap-2">
                {PRESET_COLORS.map((presetColor) => (
                  <ColorButtonInner
                    key={presetColor}
                    presetColor={presetColor}
                    currentColor={color}
                    onClick={() => setColor(presetColor)}
                  />
                ))}
              </div>
              <div className="mt-2 pt-2 border-t border-border">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="color"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    className="w-8 h-8 rounded cursor-pointer"
                  />
                  <span className="text-sm text-muted-foreground">Custom</span>
                </label>
              </div>
            </PopoverContent>
          </Popover>

          <Popover>
            <PopoverTrigger asChild>
              <button className="tool-btn" aria-label="Stroke size">
                <Minus className="w-5 h-5" style={{ strokeWidth }} />
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-2 bg-popover z-[100]" side="top">
              <div className="flex items-center gap-1">
                {STROKE_WIDTHS.map((width) => (
                  <ToolButton
                    key={width}
                    onClick={() => setStrokeWidth(width)}
                    active={strokeWidth === width}
                    label={`${width}px`}
                  >
                    <Minus className="text-current" style={{ strokeWidth: width }} />
                  </ToolButton>
                ))}
              </div>
            </PopoverContent>
          </Popover>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            <ToolButton onClick={onUndo} disabled={!canUndo} label="Undo">
              <Undo2 className="w-5 h-5" />
            </ToolButton>
            <ToolButton onClick={onRedo} disabled={!canRedo} label="Redo">
              <Redo2 className="w-5 h-5" />
            </ToolButton>
          </div>

          <ToolButton onClick={onClear} label="Clear canvas" variant="danger">
            <Trash2 className="w-5 h-5" />
          </ToolButton>
        </div>
      </div>

      {shapeDropdownOpen && (
        <div
          className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 p-2 bg-popover border border-border rounded-lg shadow-lg z-[100]"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="grid grid-cols-4 gap-1.5">
            {SHAPE_TOOLS.map((shape) => (
              <button
                key={shape.id}
                onClick={() => handleShapeSelect(shape.id)}
                className={`tool-btn flex flex-col items-center gap-0.5 p-2 ${tool === shape.id ? 'active' : ''}`}
                aria-label={shape.label}
              >
                {shape.icon}
                <span className="text-[10px] text-muted-foreground">{shape.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {shapeDropdownOpen && (
        <div className="fixed inset-0 z-[99]" onClick={() => setShapeDropdownOpen(false)} />
      )}
    </div>
  );
}
