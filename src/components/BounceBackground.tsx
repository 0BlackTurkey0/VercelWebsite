import { Box } from '@mui/material';
import { useEffect, useRef } from 'react';

const imageModules = import.meta.glob('../assets/balls/*.{png,jpg,jpeg,webp}', {
  eager: true,
  import: 'default',
});
const IMAGE_PATHS = Object.values(imageModules) as string[];

class Ball {
  x: number;
  y: number;
  radius: number;
  vx: number;
  vy: number;
  mass: number;
  imgElement: HTMLImageElement | null;

  constructor(
    x: number,
    y: number,
    radius: number,
    vx: number,
    vy: number,
    imgElement: HTMLImageElement | null,
  ) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.vx = vx;
    this.vy = vy;
    this.mass = radius;
    this.imgElement = imgElement;
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.globalAlpha = 0.25;

    if (this.imgElement && this.imgElement.complete && this.imgElement.naturalWidth !== 0) {
      const imgWidth = this.imgElement.naturalWidth;
      const imgHeight = this.imgElement.naturalHeight;
      const minSide = Math.min(imgWidth, imgHeight);

      ctx.drawImage(
        this.imgElement,
        (imgWidth - minSide) / 2,
        (imgHeight - minSide) / 2,
        minSide,
        minSide,
        this.x - this.radius,
        this.y - this.radius,
        this.radius * 2,
        this.radius * 2,
      );
    }

    const gradient = ctx.createRadialGradient(
      this.x - this.radius * 0.3,
      this.y - this.radius * 0.3,
      this.radius * 0.1,
      this.x,
      this.y,
      this.radius,
    );

    gradient.addColorStop(0, 'rgba(255, 255, 255, 0.75)');
    gradient.addColorStop(0.2, 'rgba(255, 255, 255, 0.2)');
    gradient.addColorStop(0.7, 'rgba(0, 0, 0, 0)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0.65)');

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    ctx.save();
    ctx.shadowBlur = 12;
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 0.25;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
  }
}

export default function BounceBackground(): React.JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mouseRef = useRef<{ x: number | null; y: number | null }>({ x: null, y: null });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    const balls: Ball[] = [];

    const ballCount = IMAGE_PATHS.length;

    const loadedImages = IMAGE_PATHS.map((path) => {
      const img = new Image();
      img.src = path;
      return img;
    });

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };
    const handleMouseLeave = () => {
      mouseRef.current = { x: null, y: null };
    };
    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        mouseRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    };
    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('touchmove', handleTouchMove);
    window.addEventListener('touchend', handleMouseLeave);

    for (let i = 0; i < ballCount; i++) {
      const radius = Math.random() * 5 + 20;
      let x = Math.random() * (canvas.width - radius * 2) + radius;
      let y = Math.random() * (canvas.height - radius * 2) + radius;
      const vx = (Math.random() - 0.5) * 4 + 1;
      const vy = (Math.random() - 0.5) * 4 + 1;

      const assignedImg = loadedImages.length > 0 ? loadedImages[i % loadedImages.length] : null;

      if (i !== 0) {
        for (let j = 0; j < balls.length; j++) {
          const dist = Math.hypot(x - balls[j].x, y - balls[j].y);
          if (dist < radius + balls[j].radius) {
            x = Math.random() * (canvas.width - radius * 2) + radius;
            y = Math.random() * (canvas.height - radius * 2) + radius;
            j = -1;
          }
        }
      }
      balls.push(new Ball(x, y, radius, vx, vy, assignedImg));
    }

    const rotate = (vx: number, vy: number, angle: number) => ({
      x: vx * Math.cos(angle) - vy * Math.sin(angle),
      y: vx * Math.sin(angle) + vy * Math.cos(angle),
    });

    const resolveCollision = (ball1: Ball, ball2: Ball) => {
      const xVelocityDiff = ball1.vx - ball2.vx;
      const yVelocityDiff = ball1.vy - ball2.vy;
      const xDist = ball2.x - ball1.x;
      const yDist = ball2.y - ball1.y;

      if (xVelocityDiff * xDist + yVelocityDiff * yDist >= 0) {
        const angle = -Math.atan2(ball2.y - ball1.y, ball2.x - ball1.x);
        const u1 = rotate(ball1.vx, ball1.vy, angle);
        const u2 = rotate(ball2.vx, ball2.vy, angle);

        const v1 = {
          x: (u1.x * (ball1.mass - ball2.mass) + 2 * ball2.mass * u2.x) / (ball1.mass + ball2.mass),
          y: u1.y,
        };
        const v2 = {
          x: (u2.x * (ball2.mass - ball1.mass) + 2 * ball1.mass * u1.x) / (ball1.mass + ball2.mass),
          y: u2.y,
        };

        const vFinal1 = rotate(v1.x, v1.y, -angle);
        const vFinal2 = rotate(v2.x, v2.y, -angle);

        ball1.vx = vFinal1.x;
        ball1.vy = vFinal1.y;
        ball2.vx = vFinal2.x;
        ball2.vy = vFinal2.y;
      }
    };

    const animate = () => {
      const mouse = mouseRef.current;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      balls.forEach((ball, index) => {
        ball.update();

        if (ball.x - ball.radius <= 0) {
          ball.x = ball.radius;
          ball.vx *= -1;
        } else if (ball.x + ball.radius >= canvas.width) {
          ball.x = canvas.width - ball.radius;
          ball.vx *= -1;
        }

        if (ball.y - ball.radius <= 0) {
          ball.y = ball.radius;
          ball.vy *= -1;
        } else if (ball.y + ball.radius >= canvas.height) {
          ball.y = canvas.height - ball.radius;
          ball.vy *= -1;
        }

        for (let j = index + 1; j < balls.length; j++) {
          if (
            Math.hypot(ball.x - balls[j].x, ball.y - balls[j].y) <
            ball.radius + balls[j].radius
          ) {
            resolveCollision(ball, balls[j]);
          }
        }

        if (mouse.x !== null && mouse.y !== null) {
          const dx = ball.x - mouse.x;
          const dy = ball.y - mouse.y;
          const distance = Math.hypot(dx, dy);
          const influenceRadius = 500;

          if (distance < influenceRadius && distance > 0) {
            const force =
              ((influenceRadius - distance) * (influenceRadius - distance)) /
              (influenceRadius * influenceRadius);

            const strength = 0.1;

            ball.vx += (dx / distance) * force * strength;
            ball.vy += (dy / distance) * force * strength;
          }
        }

        const maxSpeed = 1.5;
        const currentSpeed = Math.hypot(ball.vx, ball.vy);
        if (currentSpeed > maxSpeed) {
          ball.vx = (ball.vx / currentSpeed) * maxSpeed;
          ball.vy = (ball.vy / currentSpeed) * maxSpeed;
        }

        ball.draw(ctx);
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleMouseLeave);
    };
  }, []);

  return (
    <Box
      component="canvas"
      ref={canvasRef}
      sx={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'background.default',
        display: 'block',
        zIndex: -1,
      }}
    />
  );
}
