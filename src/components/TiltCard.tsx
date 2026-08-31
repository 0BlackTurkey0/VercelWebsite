import { Box } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useState, useRef } from 'react';

export default function TiltCard({
  children,
  onClick,
}: {
  children: React.ReactNode;
  onClick?: () => void;
}) {
  const theme = useTheme();

  const cardRef = useRef<HTMLDivElement>(null);

  const [transformStyle, setTransformStyle] = useState(
    'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
  );
  const [glareStyle, setGlareStyle] = useState('translate(-50%, -50%) scale(0)');

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;

    const mouseX = e.clientX - rect.left - width / 2;
    const mouseY = e.clientY - rect.top - height / 2;

    const maxRotate = 15;

    const rotateX = -(mouseY / (height / 2)) * maxRotate;
    const rotateY = (mouseX / (width / 2)) * maxRotate;

    setTransformStyle(
      `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.03, 1.03, 1.03)`,
    );

    const glareX = ((e.clientX - rect.left) / width) * 100;
    const glareY = ((e.clientY - rect.top) / height) * 100;
    const glareColor =
      theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.15)' : 'rgba(127, 127, 127, 0.15)';

    setGlareStyle(
      `radial-gradient(circle at ${glareX}% ${glareY}%, ${glareColor} 0%, rgba(255, 255, 255, 0) 60%)`,
    );
  };

  const handleMouseLeave = () => {
    setTransformStyle('perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)');
  };

  return (
    <Box
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      sx={{
        position: 'relative',
        transform: transformStyle,
        transition: 'transform 0.1s ease-out',
        willChange: 'transform',
        display: 'block',
        overflow: 'hidden',
        borderRadius: '4px',
        cursor: 'pointer',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: glareStyle,
          zIndex: 2,
          pointerEvents: 'none',
        },
      }}
    >
      {children}
    </Box>
  );
}
