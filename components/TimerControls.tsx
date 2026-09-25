'use client';

import React, { useRef } from 'react';
import { useTimerStore } from '../store/timerStore';
import { formatTime } from '../lib/timer';
import { Play, Pause, SkipForward, RotateCcw, PictureInPicture } from 'lucide-react';

export const TimerControls: React.FC = () => {
  const {
    isRunning,
    toggleTimer,
    skipPhase,
    resetTimer,
    secondsRemaining,
    flowSecondsElapsed,
    mode,
    phase,
  } = useTimerStore();

  const hiddenCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const hiddenVideoRef = useRef<HTMLVideoElement | null>(null);

  // Modern Document PiP API with Canvas Fallback
  const handleTogglePiP = async () => {
    if (typeof window === 'undefined') return;

    // 1. Try Document Picture-in-Picture API (Chrome 116+)
    if ('documentPictureInPicture' in window) {
      try {
        const pipWin = await (window as any).documentPictureInPicture.requestWindow({
          width: 320,
          height: 180,
        });

        // Copy styles
        [...document.styleSheets].forEach((styleSheet) => {
          try {
            const cssRules = [...styleSheet.cssRules].map((rule) => rule.cssText).join('');
            const style = document.createElement('style');
            style.textContent = cssRules;
            pipWin.document.head.appendChild(style);
          } catch (e) {
            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.type = styleSheet.type;
            link.media = styleSheet.media.mediaText;
            link.href = (styleSheet as any).href;
            pipWin.document.head.appendChild(link);
          }
        });

        const container = pipWin.document.createElement('div');
        container.style.display = 'flex';
        container.style.flexDirection = 'column';
        container.style.alignItems = 'center';
        container.style.justifyContent = 'center';
        container.style.height = '100vh';
        container.style.backgroundColor = '#0d1117';
        container.style.color = '#ffffff';
        container.style.fontFamily = 'monospace';

        const timeNode = pipWin.document.createElement('h1');
        timeNode.style.fontSize = '3.5rem';
        timeNode.style.fontWeight = 'bold';
        timeNode.innerText = formatTime(mode === 'flow' ? flowSecondsElapsed : secondsRemaining);

        container.appendChild(timeNode);
        pipWin.document.body.appendChild(container);

        // Update time node on interval
        const timerId = setInterval(() => {
          if (pipWin.closed) {
            clearInterval(timerId);
            return;
          }
          const current = useTimerStore.getState();
          timeNode.innerText = formatTime(
            current.mode === 'flow' ? current.flowSecondsElapsed : current.secondsRemaining
          );
        }, 500);

        return;
      } catch (err) {
        console.warn('Document PiP request failed, falling back to Canvas stream:', err);
      }
    }

    // 2. Fallback: Canvas to Video Stream PiP
    if (!hiddenCanvasRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = 400;
      canvas.height = 250;
      hiddenCanvasRef.current = canvas;
    }

    const canvas = hiddenCanvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Draw background and text
    ctx.fillStyle = '#0d1117';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#6366f1';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('TENPO FOCUS', 20, 40);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 72px monospace';
    const timeStr = formatTime(mode === 'flow' ? flowSecondsElapsed : secondsRemaining);
    ctx.fillText(timeStr, 40, 150);

    if (!hiddenVideoRef.current) {
      const video = document.createElement('video');
      video.muted = true;
      video.playsInline = true;
      hiddenVideoRef.current = video;
    }

    const video = hiddenVideoRef.current;
    if ((canvas as any).captureStream) {
      video.srcObject = (canvas as any).captureStream(10);
      await video.play();
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else {
        await video.requestPictureInPicture();
      }
    }
  };

  return (
    <div className="flex items-center gap-4 sm:gap-6 mt-4">
      {/* Reset Button */}
      <button
        onClick={resetTimer}
        className="p-3.5 sm:p-4 rounded-2xl bg-white/10 hover:bg-white/20 active:scale-95 text-white/80 hover:text-white border border-white/10 backdrop-blur-xl shadow-xl transition-all"
        title="Reset Timer (Esc)"
        aria-label="Reset timer"
      >
        <RotateCcw size={20} />
      </button>

      {/* Main Play / Pause Giant Glass Button */}
      <button
        onClick={toggleTimer}
        className={`px-8 sm:px-10 py-4 sm:py-5 rounded-3xl font-semibold text-lg sm:text-xl flex items-center gap-3 transition-all duration-200 active:scale-95 shadow-2xl border ${
          isRunning
            ? 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border-amber-400/40 shadow-amber-500/20'
            : 'bg-white/20 hover:bg-white/30 text-white border-white/30 shadow-[0_0_30px_rgba(255,255,255,0.15)]'
        } backdrop-blur-2xl`}
        title="Start or Pause (Space)"
        aria-label={isRunning ? 'Pause timer' : 'Start timer'}
      >
        {isRunning ? (
          <>
            <Pause size={24} className="fill-current" />
            <span>PAUSE</span>
          </>
        ) : (
          <>
            <Play size={24} className="fill-current ml-0.5" />
            <span>FOCUS</span>
          </>
        )}
      </button>

      {/* Skip Phase Button */}
      <button
        onClick={skipPhase}
        className="p-3.5 sm:p-4 rounded-2xl bg-white/10 hover:bg-white/20 active:scale-95 text-white/80 hover:text-white border border-white/10 backdrop-blur-xl shadow-xl transition-all"
        title="Skip to next phase"
        aria-label="Skip phase"
      >
        <SkipForward size={20} />
      </button>

      {/* Picture-in-Picture Button */}
      <button
        onClick={handleTogglePiP}
        className="p-3.5 sm:p-4 rounded-2xl bg-white/10 hover:bg-white/20 active:scale-95 text-white/80 hover:text-white border border-white/10 backdrop-blur-xl shadow-xl transition-all"
        title="Pop out Floating Mini-Player (PiP)"
        aria-label="Picture in picture"
      >
        <PictureInPicture size={20} />
      </button>
    </div>
  );
};
