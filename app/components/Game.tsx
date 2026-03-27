'use client';

import { useRef } from 'react';
import { useGame } from '../hooks/useGame';
import { CANVAS_WIDTH, CANVAS_HEIGHT } from '../hooks/constants';

export default function Game() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useGame(canvasRef);

  return (
    <canvas
      ref={canvasRef}
      width={CANVAS_WIDTH}
      height={CANVAS_HEIGHT}
      className="block"
      style={{ imageRendering: 'pixelated', border: '4px solid #6331F4', boxShadow: '0 0 40px rgba(99,49,244,0.6)' }}
    />
  );
}
