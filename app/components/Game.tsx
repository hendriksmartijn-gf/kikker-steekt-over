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
      className="block border-4 border-green-500 shadow-[0_0_40px_rgba(0,255,65,0.4)]"
      style={{ imageRendering: 'pixelated' }}
    />
  );
}
