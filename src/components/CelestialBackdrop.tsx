import { useEffect, useRef } from 'react';

interface CelestialBackdropProps {
  darkMode: boolean;
}

interface StarNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  phase: number;
  tint: 'gold' | 'sapphire' | 'pearl';
}

export default function CelestialBackdrop({ darkMode }: CelestialBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const darkRef = useRef(darkMode);
  darkRef.current = darkMode;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let startTime = performance.now();

    const pointer = { x: -1000, y: -1000, active: false };
    const nodes: StarNode[] = [];
    const NODE_COUNT = 38;

    const seedNodes = () => {
      nodes.length = 0;
      for (let i = 0; i < NODE_COUNT; i += 1) {
        const tintRoll = i % 5;
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.16,
          vy: (Math.random() - 0.5) * 0.14,
          radius: 1.1 + Math.random() * 1.6,
          phase: Math.random() * Math.PI * 2,
          tint: tintRoll === 0 ? 'gold' : tintRoll === 1 ? 'sapphire' : 'pearl',
        });
      }
    };

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      width = Math.max(320, Math.floor(rect?.width ?? window.innerWidth));
      height = Math.max(480, Math.floor(rect?.height ?? window.innerHeight));
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedNodes();
    };

    const drawRibbon = (
      t: number,
      baseY: number,
      amp: number,
      freq: number,
      speed: number,
      strokeColor: string,
      glowColor: string,
      lineWidth: number
    ) => {
      ctx.save();
      ctx.beginPath();
      const step = 18;
      for (let x = -20; x <= width + 20; x += step) {
        const y =
          baseY +
          Math.sin(x * freq + t * speed) * amp +
          Math.cos(x * freq * 0.55 - t * speed * 0.6) * (amp * 0.45);
        if (x === -20) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = glowColor;
      ctx.lineWidth = lineWidth * 8;
      ctx.lineCap = 'round';
      ctx.stroke();

      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
      ctx.restore();
    };

    const renderFrame = (now: number) => {
      const t = (now - startTime) * 0.001;
      const isDark = darkRef.current;
      ctx.clearRect(0, 0, width, height);

      // Living deep-dark-blue sky sheen where moonlight / cursor light falls
      if (isDark) {
        const lightX = pointer.active ? pointer.x : width * (0.28 + Math.sin(t * 0.18) * 0.1);
        const lightY = pointer.active ? pointer.y : height * (0.24 + Math.cos(t * 0.14) * 0.08);
        const pool = ctx.createRadialGradient(
          lightX,
          lightY,
          0,
          lightX,
          lightY,
          Math.max(width, height) * 0.42
        );
        pool.addColorStop(0, 'rgba(28, 88, 224, 0.24)');
        pool.addColorStop(0.35, 'rgba(14, 48, 134, 0.14)');
        pool.addColorStop(0.7, 'rgba(6, 20, 62, 0.05)');
        pool.addColorStop(1, 'rgba(2, 4, 10, 0)');
        ctx.fillStyle = pool;
        ctx.fillRect(0, 0, width, height);

        drawRibbon(
          t,
          height * 0.28,
          38,
          0.0031,
          0.22,
          'rgba(96, 152, 255, 0.26)',
          'rgba(28, 82, 208, 0.075)',
          1.1
        );
        drawRibbon(
          t + 2.2,
          height * 0.66,
          44,
          0.0026,
          -0.18,
          'rgba(74, 128, 240, 0.2)',
          'rgba(18, 56, 156, 0.065)',
          1
        );
      } else {
        drawRibbon(
          t,
          height * 0.26,
          34,
          0.0031,
          0.2,
          'rgba(168, 130, 62, 0.16)',
          'rgba(232, 208, 160, 0.09)',
          1
        );
        drawRibbon(
          t + 1.8,
          height * 0.7,
          40,
          0.0025,
          -0.16,
          'rgba(37, 78, 168, 0.12)',
          'rgba(190, 214, 248, 0.14)',
          1
        );
      }

      // Soft constellation graph nodes & whisper-thin connecting hairlines
      const maxLinkDist = 148;
      for (let i = 0; i < nodes.length; i += 1) {
        const a = nodes[i];
        if (!prefersReduced) {
          a.x += a.vx;
          a.y += a.vy;
          if (a.x < -12) a.x = width + 12;
          if (a.x > width + 12) a.x = -12;
          if (a.y < -12) a.y = height + 12;
          if (a.y > height + 12) a.y = -12;
        }

        for (let j = i + 1; j < nodes.length; j += 1) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < maxLinkDist) {
            const alpha = (1 - dist / maxLinkDist) * (isDark ? 0.18 : 0.11);
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = isDark
              ? `rgba(110, 158, 248, ${alpha.toFixed(3)})`
              : `rgba(128, 102, 58, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.75;
            ctx.stroke();
          }
        }

        if (pointer.active) {
          const pdx = a.x - pointer.x;
          const pdy = a.y - pointer.y;
          const pdist = Math.hypot(pdx, pdy);
          if (pdist < 165) {
            const pAlpha = (1 - pdist / 165) * (isDark ? 0.42 : 0.22);
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.strokeStyle = isDark
              ? `rgba(120, 174, 255, ${pAlpha.toFixed(3)})`
              : `rgba(30, 64, 175, ${pAlpha.toFixed(3)})`;
            ctx.lineWidth = 0.9;
            ctx.stroke();
          }
        }

        const twinkle = 0.55 + 0.45 * Math.sin(t * 1.4 + a.phase);
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.radius, 0, Math.PI * 2);
        if (isDark) {
          ctx.fillStyle =
            a.tint === 'gold'
              ? `rgba(186, 214, 255, ${(0.82 * twinkle).toFixed(3)})`
              : a.tint === 'sapphire'
                ? `rgba(88, 148, 255, ${(0.88 * twinkle).toFixed(3)})`
                : `rgba(232, 240, 255, ${(0.64 * twinkle).toFixed(3)})`;
        } else {
          ctx.fillStyle =
            a.tint === 'gold'
              ? `rgba(164, 126, 59, ${(0.45 * twinkle).toFixed(3)})`
              : a.tint === 'sapphire'
                ? `rgba(30, 64, 175, ${(0.34 * twinkle).toFixed(3)})`
                : `rgba(120, 114, 102, ${(0.24 * twinkle).toFixed(3)})`;
        }
        ctx.fill();
      }
    };

    let isVisible = true;
    let lastDraw = 0;
    const schedule = () => {
      if (!prefersReduced && isVisible && !document.hidden && !rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const tick = (now: number) => {
      rafId = 0;
      if (now - lastDraw >= 32) {
        lastDraw = now;
        renderFrame(now);
      }
      schedule();
    };

    const handleVisibility = () => {
      if (document.hidden && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      } else {
        schedule();
      }
    };

    let observer: IntersectionObserver | null = null;
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          isVisible = entries[0]?.isIntersecting ?? true;
          if (!isVisible && rafId) {
            window.cancelAnimationFrame(rafId);
            rafId = 0;
          } else {
            schedule();
          }
        },
        { threshold: 0 }
      );
      observer.observe(canvas);
    }

    const handleMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active =
        pointer.x >= 0 && pointer.x <= rect.width && pointer.y >= 0 && pointer.y <= rect.height;
    };

    const handleLeave = () => {
      pointer.active = false;
    };

    resize();
    renderFrame(performance.now());
    schedule();

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (observer) observer.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
