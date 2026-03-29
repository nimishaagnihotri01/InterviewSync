import { Eraser } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

const drawStroke = (context, stroke) => {
  context.strokeStyle = stroke.color ?? '#1f7ae0';
  context.lineWidth = stroke.width ?? 2;
  context.lineCap = 'round';
  context.beginPath();
  context.moveTo(stroke.from.x, stroke.from.y);
  context.lineTo(stroke.to.x, stroke.to.y);
  context.stroke();
};

export const Whiteboard = ({ socket, roomId }) => {
  const canvasRef = useRef(null);
  const drawingRef = useRef(false);
  const [size, setSize] = useState({ width: 900, height: 300 });

  useEffect(() => {
    const resize = () => {
      const canvas = canvasRef.current;
      if (!canvas?.parentElement) {
        return;
      }

      setSize({
        width: canvas.parentElement.clientWidth - 10,
        height: 300,
      });
    };

    resize();
    window.addEventListener('resize', resize);

    return () => window.removeEventListener('resize', resize);
  }, []);

  useEffect(() => {
    if (!socket) {
      return undefined;
    }

    const context = canvasRef.current?.getContext('2d');
    if (!context) {
      return undefined;
    }

    const handleRemoteDraw = ({ stroke }) => drawStroke(context, stroke);
    const handleClear = () => context.clearRect(0, 0, size.width, size.height);

    socket.on('whiteboard:draw', handleRemoteDraw);
    socket.on('whiteboard:clear', handleClear);

    return () => {
      socket.off('whiteboard:draw', handleRemoteDraw);
      socket.off('whiteboard:clear', handleClear);
    };
  }, [roomId, size.height, size.width, socket]);

  const getPoint = (event) => {
    const bounds = canvasRef.current.getBoundingClientRect();

    return {
      x: event.clientX - bounds.left,
      y: event.clientY - bounds.top,
    };
  };

  const draw = (from, to, emit = true) => {
    const context = canvasRef.current?.getContext('2d');
    if (!context) {
      return;
    }

    const stroke = { from, to, width: 2, color: '#1f7ae0' };
    drawStroke(context, stroke);

    if (emit) {
      socket?.emit('whiteboard:draw', { roomId, stroke });
    }
  };

  return (
    <Card className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="font-display text-lg font-semibold">Shared whiteboard</p>
          <p className="text-sm text-slate-500">Sketch diagrams, edge cases, and timelines together.</p>
        </div>
        <Button
          variant="secondary"
          onClick={() => {
            const context = canvasRef.current?.getContext('2d');
            context?.clearRect(0, 0, size.width, size.height);
            socket?.emit('whiteboard:clear', { roomId });
          }}
        >
          <Eraser className="mr-2 h-4 w-4" />
          Clear
        </Button>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-950">
        <canvas
          ref={canvasRef}
          width={size.width}
          height={size.height}
          className="w-full cursor-crosshair rounded-2xl bg-white dark:bg-slate-950"
          onMouseDown={(event) => {
            drawingRef.current = getPoint(event);
          }}
          onMouseUp={() => {
            drawingRef.current = false;
          }}
          onMouseLeave={() => {
            drawingRef.current = false;
          }}
          onMouseMove={(event) => {
            if (!drawingRef.current) {
              return;
            }

            const nextPoint = getPoint(event);
            draw(drawingRef.current, nextPoint);
            drawingRef.current = nextPoint;
          }}
        />
      </div>
    </Card>
  );
};
