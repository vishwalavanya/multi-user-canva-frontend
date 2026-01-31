export interface Point {
  x: number;
  y: number;
}

export type ShapeType =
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

export function isShapeTool(tool: string): tool is ShapeType {
  const shapeTools: ShapeType[] = [
    'rectangle',
    'square',
    'circle',
    'triangle',
    'pentagon',
    'hexagon',
    'star',
    'diamond',
    'line',
    'arrow',
    'ellipse',
    'heart',
  ];
  return shapeTools.includes(tool as ShapeType);
}

export function drawShape(
  ctx: CanvasRenderingContext2D,
  shapeType: ShapeType,
  start: Point,
  end: Point,
  strokeColor: string,
  lineWidth: number
): void {
  ctx.save();
  ctx.beginPath();
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const width = end.x - start.x;
  const height = end.y - start.y;

  switch (shapeType) {
    case 'rectangle':
      drawRectangle(ctx, start, width, height);
      break;
    case 'square':
      drawSquare(ctx, start, width, height);
      break;
    case 'circle':
      drawCircle(ctx, start, width, height);
      break;
    case 'ellipse':
      drawEllipse(ctx, start, width, height);
      break;
    case 'triangle':
      drawTriangle(ctx, start, width, height);
      break;
    case 'pentagon':
      drawRegularPolygon(ctx, start, width, height, 5);
      break;
    case 'hexagon':
      drawRegularPolygon(ctx, start, width, height, 6);
      break;
    case 'star':
      drawStar(ctx, start, width, height, 5);
      break;
    case 'diamond':
      drawDiamond(ctx, start, width, height);
      break;
    case 'line':
      drawLine(ctx, start, end);
      break;
    case 'arrow':
      drawArrow(ctx, start, end, lineWidth);
      break;
    case 'heart':
      drawHeart(ctx, start, width, height);
      break;
  }

  ctx.stroke();
  ctx.restore();
}

function drawRectangle(
  ctx: CanvasRenderingContext2D,
  start: Point,
  width: number,
  height: number
): void {
  ctx.rect(start.x, start.y, width, height);
}

function drawSquare(
  ctx: CanvasRenderingContext2D,
  start: Point,
  width: number,
  height: number
): void {
  const size = Math.min(Math.abs(width), Math.abs(height));
  const signX = width >= 0 ? 1 : -1;
  const signY = height >= 0 ? 1 : -1;
  ctx.rect(start.x, start.y, size * signX, size * signY);
}

function drawCircle(
  ctx: CanvasRenderingContext2D,
  start: Point,
  width: number,
  height: number
): void {
  const radius = Math.sqrt(width * width + height * height) / 2;
  const centerX = start.x + width / 2;
  const centerY = start.y + height / 2;
  ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
}

function drawEllipse(
  ctx: CanvasRenderingContext2D,
  start: Point,
  width: number,
  height: number
): void {
  const centerX = start.x + width / 2;
  const centerY = start.y + height / 2;
  const radiusX = Math.abs(width) / 2;
  const radiusY = Math.abs(height) / 2;
  ctx.ellipse(centerX, centerY, radiusX, radiusY, 0, 0, Math.PI * 2);
}

function drawTriangle(
  ctx: CanvasRenderingContext2D,
  start: Point,
  width: number,
  height: number
): void {
  const topX = start.x + width / 2;
  const topY = start.y;

  ctx.moveTo(topX, topY);
  ctx.lineTo(start.x + width, start.y + height);
  ctx.lineTo(start.x, start.y + height);
  ctx.closePath();
}

function drawRegularPolygon(
  ctx: CanvasRenderingContext2D,
  start: Point,
  width: number,
  height: number,
  sides: number
): void {
  const centerX = start.x + width / 2;
  const centerY = start.y + height / 2;
  const radius = Math.min(Math.abs(width), Math.abs(height)) / 2;
  const step = (Math.PI * 2) / sides;
  const offset = -Math.PI / 2;

  for (let i = 0; i <= sides; i++) {
    const angle = offset + i * step;
    const x = centerX + radius * Math.cos(angle);
    const y = centerY + radius * Math.sin(angle);

    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }

  ctx.closePath();
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  start: Point,
  width: number,
  height: number,
  points: number
): void {
  const centerX = start.x + width / 2;
  const centerY = start.y + height / 2;
  const outer = Math.min(Math.abs(width), Math.abs(height)) / 2;
  const inner = outer * 0.4;
  const step = Math.PI / points;
  const offset = -Math.PI / 2;

  for (let i = 0; i < points * 2; i++) {
    const radius = i % 2 === 0 ? outer : inner;
    const angle = offset + i * step;
    const x = centerX + radius * Math.cos(angle);
    const y = centerY + radius * Math.sin(angle);

    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }

  ctx.closePath();
}

function drawDiamond(
  ctx: CanvasRenderingContext2D,
  start: Point,
  width: number,
  height: number
): void {
  const centerX = start.x + width / 2;
  const centerY = start.y + height / 2;

  ctx.moveTo(centerX, start.y);
  ctx.lineTo(start.x + width, centerY);
  ctx.lineTo(centerX, start.y + height);
  ctx.lineTo(start.x, centerY);
  ctx.closePath();
}

function drawLine(
  ctx: CanvasRenderingContext2D,
  start: Point,
  end: Point
): void {
  ctx.moveTo(start.x, start.y);
  ctx.lineTo(end.x, end.y);
}

function drawArrow(
  ctx: CanvasRenderingContext2D,
  start: Point,
  end: Point,
  lineWidth: number
): void {
  const headLength = Math.max(lineWidth * 3, 12);
  const angle = Math.atan2(end.y - start.y, end.x - start.x);

  ctx.moveTo(start.x, start.y);
  ctx.lineTo(end.x, end.y);

  ctx.moveTo(end.x, end.y);
  ctx.lineTo(
    end.x - headLength * Math.cos(angle - Math.PI / 6),
    end.y - headLength * Math.sin(angle - Math.PI / 6)
  );

  ctx.moveTo(end.x, end.y);
  ctx.lineTo(
    end.x - headLength * Math.cos(angle + Math.PI / 6),
    end.y - headLength * Math.sin(angle + Math.PI / 6)
  );
}

function drawHeart(
  ctx: CanvasRenderingContext2D,
  start: Point,
  width: number,
  height: number
): void {
  const centerX = start.x + width / 2;
  const topY = start.y + Math.abs(height) * 0.3;
  const bottomY = start.y + height;

  ctx.moveTo(centerX, bottomY);

  ctx.bezierCurveTo(
    start.x - Math.abs(width) * 0.1,
    start.y + Math.abs(height) * 0.6,
    start.x - Math.abs(width) * 0.1,
    topY - Math.abs(height) * 0.15,
    centerX,
    topY
  );

  ctx.bezierCurveTo(
    start.x + width + Math.abs(width) * 0.1,
    topY - Math.abs(height) * 0.15,
    start.x + width + Math.abs(width) * 0.1,
    start.y + Math.abs(height) * 0.6,
    centerX,
    bottomY
  );
}
