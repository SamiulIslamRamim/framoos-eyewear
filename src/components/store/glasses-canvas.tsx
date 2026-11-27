"use client";
import { useEffect, useRef } from "react";

export function GlassesCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const resize = () => { canvas.width = canvas.parentElement!.clientWidth; canvas.height = 280; };
    resize();
    window.addEventListener("resize", resize);
    let angle = 0, pulse = 0, raf = 0;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cx = canvas.width / 2, cy = canvas.height / 2;
      angle += 0.02;
      pulse = (pulse + 0.04) % (Math.PI * 2);

      ctx.beginPath();
      ctx.arc(cx, cy, 40 + Math.sin(pulse) * 30 + 60, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(99,102,241,0.15)"; ctx.lineWidth = 1; ctx.stroke();

      ctx.save(); ctx.translate(cx, cy); ctx.rotate(angle);
      const g = ctx.createLinearGradient(-100, -100, 100, 100);
      g.addColorStop(0, "rgba(6,182,212,0.4)"); g.addColorStop(1, "rgba(99,102,241,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 140, 0, Math.PI / 3); ctx.fill();
      ctx.restore();

      const fy = cy + Math.sin(angle * 1.5) * 6;
      ctx.lineWidth = 3.5; ctx.strokeStyle = "#fff";
      ctx.beginPath(); ctx.roundRect(cx - 100, fy - 35, 75, 55, 16); ctx.stroke(); ctx.fillStyle = "rgba(99,102,241,0.12)"; ctx.fill();
      ctx.beginPath(); ctx.roundRect(cx + 25, fy - 35, 75, 55, 16); ctx.stroke(); ctx.fillStyle = "rgba(6,182,212,0.12)"; ctx.fill();
      ctx.beginPath(); ctx.moveTo(cx - 25, fy - 10); ctx.lineTo(cx + 25, fy - 10); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - 100, fy - 15); ctx.lineTo(cx - 135, fy - 22); ctx.moveTo(cx + 100, fy - 15); ctx.lineTo(cx + 135, fy - 22); ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx - 85, fy - 25); ctx.lineTo(cx - 45, fy + 10); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + 40, fy - 25); ctx.lineTo(cx + 80, fy + 10); ctx.stroke();
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);

  return <canvas ref={ref} className="h-72 w-full rounded-2xl" />;
}