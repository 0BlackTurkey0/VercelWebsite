import { Typography, type TypographyProps, Box } from '@mui/material';
import { useState, useEffect } from 'react';

export default function TypewriterMui({
  children,
  interval = 100,
  ...restProps
}: {
  children: string;
  interval: number;
} & TypographyProps) {
  const [index, setIndex] = useState(0);
  const [displayTitle, setDisplayTitle] = useState('');

  useEffect(() => {
    if (index < children.length) {
      const timer = setTimeout(() => {
        setDisplayTitle((prev) => prev + children.charAt(index));
        setIndex((prev) => prev + 1);
      }, interval);

      return () => clearTimeout(timer);
    }
  }, [index, children, interval]);

  return (
    <Box>
      <Typography
        {...restProps}
        sx={{
          fontFamily: 'monospace',
          ...restProps.sx,
        }}
      >
        {displayTitle}
        {index < children.length && <span>_</span>}
      </Typography>
    </Box>
  );
}
