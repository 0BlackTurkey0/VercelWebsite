import DownloadIcon from '@mui/icons-material/Download';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { Box, Paper, Stack, Typography, Button } from '@mui/material';
import { useState, useEffect, useRef } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';

import ResumePath from '../assets/resume.pdf';

Resume.order = 3;

pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`;

export default function Resume() {
  const [numPages, setNumPages] = useState<number | null>(null);

  const [pdfWidth, setPdfWidth] = useState<number>(700);

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const updateWidth = () => {
      if (containerRef.current) {
        const containerWidth = containerRef.current.getBoundingClientRect().width;
        const padding = 32;
        const maxWidth = 740;

        setPdfWidth(Math.min(containerWidth - padding, maxWidth));
      }
    };

    const resizeObserver = new ResizeObserver(() => {
      updateWidth();
    });

    resizeObserver.observe(containerRef.current);

    updateWidth();

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  const onDocumentLoadSuccess = ({ numPages: total }: { numPages: number }): void => {
    setNumPages(total);
  };

  return (
    <Box sx={{ width: '100%', maxWidth: 800, margin: 'auto', mt: 4, px: 2 }}>
      <Stack
        direction="row"
        spacing={2}
        sx={{
          mb: 2,
          justifyContent: 'flex-end',
          alignItems: 'flex-start',
        }}
      >
        <Stack direction="row" spacing={1.5}>
          <Button
            variant="outlined"
            size="small"
            startIcon={<OpenInNewIcon />}
            href={ResumePath}
            target="_blank"
            rel="noopener noreferrer"
            sx={{ borderRadius: 2, textTransform: 'none' }}
          >
            Open in New Tab
          </Button>
          <Button
            variant="contained"
            size="small"
            startIcon={<DownloadIcon />}
            href={ResumePath}
            download="Resume_JyunYanLin.pdf"
            sx={{ borderRadius: 2, boxShadow: 2, textTransform: 'none' }}
          >
            Download PDF
          </Button>
        </Stack>
      </Stack>

      <Paper elevation={4} sx={{ height: 'auto', borderRadius: 3 }}>
        <Box
          ref={containerRef}
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            p: 2,
            gap: 2,
            width: '100%',
          }}
        >
          <Document
            file={ResumePath}
            onLoadSuccess={onDocumentLoadSuccess}
            loading={<Typography sx={{ p: 4 }}>Loading PDF...</Typography>}
            error={<Typography sx={{ p: 4, color: 'error.main' }}>Failed to load PDF.</Typography>}
          >
            {numPages && numPages > 0
              ? Array.from(new Array(numPages), (_, index: number) => (
                  <Page
                    key={`page_${index + 1}`}
                    pageNumber={index + 1}
                    renderAnnotationLayer={false}
                    renderTextLayer={false}
                    width={pdfWidth}
                  />
                ))
              : null}
          </Document>
        </Box>
      </Paper>
    </Box>
  );
}
