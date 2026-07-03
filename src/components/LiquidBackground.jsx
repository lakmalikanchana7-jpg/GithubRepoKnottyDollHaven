import { useEffect, useRef } from 'react';

export default function LiquidBackground() {
  const canvasRef = useRef(null);
  const animRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const blobs = [
      { x: 0.15, y: 0.2, r: 0.35, vx: 0.0003, vy: 0.0002, color: 'rgba(242,165,142,0.22)' },
      { x: 0.75, y: 0.15, r: 0.28, vx: -0.0002, vy: 0.0003, color: 'rgba(232,128,106,0.18)' },
      { x: 0.5, y: 0.6, r: 0.32, vx: 0.0002, vy: -0.0003, color: 'rgba(214,234,232,0.25)' },
      { x: 0.85, y: 0.7, r: 0.25, vx: -0.0003, vy: -0.0002, color: 'rgba(247,197,181,0.20)' },
      { x: 0.3, y: 0.85, r: 0.22, vx: 0.0004, vy: 0.0001, color: 'rgba(201,168,124,0.15)' },
    ];

    let t = 0;

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }

    function draw() {
      t += 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const w = canvas.width, h = canvas.height;

      blobs.forEach((b) => {
        const cx = (Math.sin(t * b.vx * 1000 + b.x * 10) * 0.12 + b.x) * w;
        const cy = (Math.cos(t * b.vy * 1000 + b.y * 10) * 0.10 + b.y) * h;
        const r = b.r * Math.min(w, h);

        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
        grad.addColorStop(0, b.color);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
      });

      animRef.current = requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener('resize', resize);
    draw();

    return () => {
      window.removeEventListener('resize', resize);
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      style={{ opacity: 0.7 }}
    />
  );
}