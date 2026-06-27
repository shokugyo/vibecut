import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, Sparkles, Wind, Video, Paintbrush } from 'lucide-react';

interface AnimationStudioProps {
  isGenerating: boolean;
  onGenerationComplete: () => void;
  hairWavingSpeed: number; // 髪の揺れ速度 (1〜5)
  cameraPan: boolean; // カメラを左から右に振るかどうか
}

export const AnimationStudio: React.FC<AnimationStudioProps> = ({
  isGenerating,
  onGenerationComplete,
  hairWavingSpeed,
  cameraPan,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState<'rough' | 'generating' | 'final'>('rough');
  
  // Simulated camera offsets
  const cameraOffsetRef = useRef(0);
  const animationFrameRef = useRef<number | null>(null);
  const timeRef = useRef(0);

  // Handle generation simulation
  useEffect(() => {
    if (isGenerating) {
      setStage('generating');
      setProgress(0);
      setIsPlaying(false);
      
      const interval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) {
            clearInterval(interval);
            setStage('final');
            setIsPlaying(true);
            onGenerationComplete();
            return 100;
          }
          return prev + 4;
        });
      }, 100);

      return () => clearInterval(interval);
    }
  }, [isGenerating]);

  // Main animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Handle camera panning
      if (cameraPan && isPlaying && stage === 'final') {
        cameraOffsetRef.current = (cameraOffsetRef.current + 1.2) % (canvas.width);
      } else if (!cameraPan) {
        cameraOffsetRef.current = 0;
      }

      ctx.save();
      
      // Apply camera panning transform
      if (cameraPan && stage === 'final') {
        const offset = -cameraOffsetRef.current;
        // Draw scene twice for seamless wrapping
        ctx.translate(offset, 0);
        drawScene(ctx, canvas.width, canvas.height, 0);
        drawScene(ctx, canvas.width, canvas.height, canvas.width);
      } else {
        drawScene(ctx, canvas.width, canvas.height, 0);
      }

      ctx.restore();

      // UI Overlay overlays on generating
      if (stage === 'generating') {
        drawGeneratingOverlay(ctx, canvas.width, canvas.height);
      }

      if (isPlaying && (stage === 'final' || stage === 'rough')) {
        timeRef.current += 0.05;
      }
      animationFrameRef.current = requestAnimationFrame(render);
    };

    // Draw elements
    const drawScene = (
      c: CanvasRenderingContext2D, 
      w: number, 
      h: number, 
      offsetX: number
    ) => {
      const cx = w / 2 + offsetX;
      const cy = h / 2 + 10;
      const t = timeRef.current;

      // Draw futuristic grid background
      c.strokeStyle = 'rgba(168, 85, 247, 0.05)';
      c.lineWidth = 1;
      for (let i = 0; i < w; i += 40) {
        c.beginPath();
        c.moveTo(i + offsetX, 0);
        c.lineTo(i + offsetX, h);
        c.stroke();
      }
      for (let j = 0; j < h; j += 40) {
        c.beginPath();
        c.moveTo(offsetX, j);
        c.lineTo(w + offsetX, j);
        c.stroke();
      }

      // Draw hills background (just for parallax check)
      c.fillStyle = 'rgba(255, 255, 255, 0.02)';
      c.beginPath();
      c.moveTo(offsetX, h);
      c.quadraticCurveTo(w / 4 + offsetX, h - 80, w / 2 + offsetX, h);
      c.moveTo(w / 2 + offsetX, h);
      c.quadraticCurveTo(3 * w / 4 + offsetX, h - 120, w + offsetX, h);
      c.fill();

      const isFinal = stage === 'final';

      if (!isFinal) {
        // Draw Rough lineart character (Sketchy style)
        c.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        c.lineWidth = 2.5;
        c.setLineDash([5, 5]); // Sketch dash

        // Head/Face
        c.beginPath();
        c.arc(cx, cy - 30, 40, 0, Math.PI * 2);
        c.stroke();

        // Eyes (Sketch lines)
        c.beginPath();
        c.moveTo(cx - 15, cy - 35);
        c.lineTo(cx - 5, cy - 35);
        c.moveTo(cx + 5, cy - 35);
        c.lineTo(cx + 15, cy - 35);
        c.stroke();

        // Hair (Rough curves)
        c.beginPath();
        c.moveTo(cx - 40, cy - 40);
        c.bezierCurveTo(cx - 70, cy - 70, cx + 70, cy - 70, cx + 40, cy - 40);
        c.stroke();

        // Wind hair flow (Static or very slow in sketch)
        const wave = Math.sin(t * 1.5) * 5;
        c.beginPath();
        c.moveTo(cx - 35, cy - 20);
        c.quadraticCurveTo(cx - 70 + wave, cy - 10, cx - 110 + wave * 1.5, cy + 20);
        c.moveTo(cx + 35, cy - 20);
        c.quadraticCurveTo(cx + 70 + wave, cy - 10, cx + 110 + wave * 1.5, cy + 20);
        c.stroke();
        
        c.setLineDash([]); // Reset
      } else {
        // Draw Final Colored, In-betweened Smooth Character
        // Colors
        const baseColor = 'hsl(270, 95%, 65%)'; // Purple
        const aquaColor = 'hsl(190, 100%, 48%)'; // Aqua

        // Body
        c.fillStyle = 'rgba(255, 255, 255, 0.08)';
        c.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(cx - 20, cy + 10);
        c.lineTo(cx - 40, cy + 80);
        c.lineTo(cx + 40, cy + 80);
        c.lineTo(cx + 20, cy + 10);
        c.closePath();
        c.fill();
        c.stroke();

        // Back Hair (flowing in wind)
        c.fillStyle = baseColor;
        c.strokeStyle = 'rgba(255,255,255,0.3)';
        
        // Hair waviness responds to speed props
        const waveSpeed = t * (hairWavingSpeed * 1.3);
        const waveAmp = 10 + hairWavingSpeed * 6;

        c.beginPath();
        c.moveTo(cx - 35, cy - 20);
        // Left hair strand with Math.sin wave
        const flowY1 = cy + 40;
        const flowX1 = cx - 70 + Math.sin(waveSpeed) * waveAmp;
        const endY1 = cy + 90;
        const endX1 = cx - 120 + Math.sin(waveSpeed - 1) * (waveAmp * 1.5);
        c.quadraticCurveTo(flowX1, flowY1, endX1, endY1);
        c.lineTo(endX1 + 10, endY1 + 10);
        c.quadraticCurveTo(flowX1 + 10, flowY1 + 5, cx - 25, cy - 10);
        c.closePath();
        c.fill();
        c.stroke();

        // Right hair strand
        c.beginPath();
        c.moveTo(cx + 35, cy - 20);
        const flowY2 = cy + 40;
        const flowX2 = cx + 70 + Math.sin(waveSpeed + 0.5) * waveAmp;
        const endY2 = cy + 90;
        const endX2 = cx + 120 + Math.sin(waveSpeed - 0.5) * (waveAmp * 1.5);
        c.quadraticCurveTo(flowX2, flowY2, endX2, endY2);
        c.lineTo(endX2 - 10, endY2 + 10);
        c.quadraticCurveTo(flowX2 - 10, flowY2 + 5, cx + 25, cy - 10);
        c.closePath();
        c.fill();
        c.stroke();

        // Face Glow/Base
        c.fillStyle = 'rgba(20, 18, 40, 0.95)';
        c.strokeStyle = baseColor;
        c.lineWidth = 3;
        c.shadowColor = baseColor;
        c.shadowBlur = 10;
        c.beginPath();
        c.arc(cx, cy - 30, 42, 0, Math.PI * 2);
        c.fill();
        c.stroke();
        c.shadowBlur = 0; // Reset glow

        // Eyes (Glow neon cyan)
        c.fillStyle = aquaColor;
        c.shadowColor = aquaColor;
        c.shadowBlur = 8;
        c.beginPath();
        c.ellipse(cx - 15, cy - 35, 6, 8, 0, 0, Math.PI * 2);
        c.ellipse(cx + 15, cy - 35, 6, 8, 0, 0, Math.PI * 2);
        c.fill();
        c.shadowBlur = 0;

        // Front Hair bangs
        c.fillStyle = baseColor;
        c.beginPath();
        c.moveTo(cx - 45, cy - 35);
        c.quadraticCurveTo(cx, cy - 65, cx + 45, cy - 35);
        c.lineTo(cx + 30, cy - 25);
        c.quadraticCurveTo(cx, cy - 40, cx - 30, cy - 25);
        c.closePath();
        c.fill();
      }
    };

    const drawGeneratingOverlay = (c: CanvasRenderingContext2D, w: number, h: number) => {
      // Dark overlay
      c.fillStyle = 'rgba(10, 8, 20, 0.75)';
      c.fillRect(0, 0, w, h);

      // Scanning line
      const scanY = (tRefCurrent() * 200) % h;
      c.strokeStyle = 'var(--color-secondary)';
      c.shadowColor = 'var(--color-secondary)';
      c.shadowBlur = 15;
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(0, scanY);
      c.lineTo(w, scanY);
      c.stroke();
      c.shadowBlur = 0;

      // Loading text
      c.fillStyle = 'white';
      c.font = 'bold 14px Outfit, sans-serif';
      c.textAlign = 'center';
      c.fillText(`Gemini Omni: 中割フレーム生成 & 彩色中...`, w / 2, h / 2 - 20);

      c.fillStyle = 'var(--text-muted)';
      c.font = '11px Inter, sans-serif';
      c.fillText(`キャラクター構造解析完了 ➔ 前後フレーム補間中`, w / 2, h / 2 + 5);

      // Progress bar
      const pWidth = 200;
      const px = w / 2 - pWidth / 2;
      const py = h / 2 + 25;
      c.fillStyle = 'rgba(255,255,255,0.05)';
      c.fillRect(px, py, pWidth, 8);
      c.fillStyle = 'linear-gradient(to right, var(--color-primary), var(--color-secondary))';
      // Canvas gradient
      const grad = c.createLinearGradient(px, py, px + pWidth, py);
      grad.addColorStop(0, 'hsl(270, 95%, 65%)');
      grad.addColorStop(1, 'hsl(190, 100%, 48%)');
      c.fillStyle = grad;
      c.fillRect(px, py, (pWidth * progress) / 100, 8);
    };

    const tRefCurrent = () => timeRef.current;

    render();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [stage, isPlaying, hairWavingSpeed, cameraPan, isGenerating, progress]);

  return (
    <div className="flex flex-col gap-4">
      {/* Visual Canvas Area */}
      <div className="relative rounded-xl border border-white/5 bg-black/40 overflow-hidden group shadow-inner">
        {/* Dynamic status badges */}
        <div className="absolute top-4 left-4 z-10 flex gap-2">
          {stage === 'rough' && (
            <span className="badge font-semibold">ラフ線画状態 (手書き絵コンテ)</span>
          )}
          {stage === 'generating' && (
            <span className="badge badge-rose font-semibold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 animate-spin" />
              自律中割フレーム生成中 ({progress}%)
            </span>
          )}
          {stage === 'final' && (
            <span className="badge badge-aqua font-semibold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[var(--color-secondary)]" />
              AI補間・彩色完了 (60fps)
            </span>
          )}
        </div>

        {/* Floating controls when final */}
        {stage === 'final' && (
          <div className="absolute bottom-4 right-4 z-10 flex gap-2">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="p-2 rounded bg-black/60 border border-white/10 hover:border-white/20 text-white flex items-center justify-center transition-all"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
          </div>
        )}

        <canvas
          ref={canvasRef}
          width={580}
          height={260}
          className="w-full block bg-gradient-to-b from-[#0a0815] to-[#120f26]"
        />
      </div>

      {/* Control Status Indicators */}
      <div className="grid grid-cols-3 gap-3">
        <div className="glass p-3 flex flex-col justify-center">
          <div className="flex items-center gap-2 mb-1">
            <Wind className={`w-4 h-4 ${hairWavingSpeed > 2 ? 'text-[var(--color-accent)] animate-bounce' : 'text-[var(--color-muted)]'}`} />
            <span className="text-[11px] text-[var(--text-muted)] font-semibold">髪のなびき (風速)</span>
          </div>
          <span className="text-sm font-bold text-white">
            {hairWavingSpeed === 2 ? 'デフォルト (Lv.2)' : `激しい (Lv.${hairWavingSpeed})`}
          </span>
        </div>

        <div className="glass p-3 flex flex-col justify-center">
          <div className="flex items-center gap-2 mb-1">
            <Video className={`w-4 h-4 ${cameraPan ? 'text-[var(--color-secondary)] animate-pulse' : 'text-[var(--color-muted)]'}`} />
            <span className="text-[11px] text-[var(--text-muted)] font-semibold">カメラワーク</span>
          </div>
          <span className="text-sm font-bold text-white">
            {cameraPan ? '左 ➔ 右パン (動的)' : '固定カメラ (Static)'}
          </span>
        </div>

        <div className="glass p-3 flex flex-col justify-center">
          <div className="flex items-center gap-2 mb-1">
            <Paintbrush className="w-4 h-4 text-[var(--color-primary)]" />
            <span className="text-[11px] text-[var(--text-muted)] font-semibold">彩色補間</span>
          </div>
          <span className="text-sm font-bold text-white">
            {stage === 'final' ? 'Neoplastic Gradient' : '未処理 (線画のみ)'}
          </span>
        </div>
      </div>
    </div>
  );
};
