import CloseIcon from '@mui/icons-material/Close';
import SchoolIcon from '@mui/icons-material/School';
import WorkIcon from '@mui/icons-material/Work';
import {
  Timeline,
  TimelineItem,
  TimelineSeparator,
  TimelineConnector,
  TimelineContent,
  TimelineOppositeContent,
  TimelineDot,
} from '@mui/lab';
import {
  Stack,
  Chip,
  Typography,
  Paper,
  Box,
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useRef, useState } from 'react';

import { TiltCard } from '../components';
import { EXPERIENCE_DATA } from '../constants';

About.order = 2;

export default function About() {
  const [selectedItem, setSelectedItem] = useState<(typeof EXPERIENCE_DATA)[number] | null>(null);

  const lastActiveItem = useRef<(typeof EXPERIENCE_DATA)[number] | null>(null);

  if (selectedItem) {
    lastActiveItem.current = selectedItem;
  }

  const displayItem = selectedItem || lastActiveItem.current;

  const handleOpen = (item: (typeof EXPERIENCE_DATA)[number]) => {
    setSelectedItem(item);
  };

  const handleClose = () => {
    setSelectedItem(null);
  };

  const theme = useTheme();

  const isDesktop = useMediaQuery(theme.breakpoints.up('sm'));

  return (
    <Box sx={{ maxWidth: 1300, margin: '0 auto', padding: 4 }}>
      <Typography variant="h4" align="center" gutterBottom>
        Education & Career
      </Typography>
      <Timeline
        position={isDesktop ? 'alternate' : 'right'}
        sx={{
          ...(!isDesktop && {
            '& .MuiTimelineItem-root': {
              flexDirection: 'row !important',
            },
            '& .MuiTimelineItem-root::before': {
              display: 'none !important',
            },
            '& .MuiTimelineOppositeContent-root': {
              flex: '0 0 70px',
              textAlign: 'right',
              paddingRight: '16px',
            },
            '& .MuiTimelineContent-root': {
              flex: 1,
            },
          }),
        }}
      >
        {EXPERIENCE_DATA.map((item, itemIndex) => (
          <TimelineItem key={item.title}>
            <TimelineOppositeContent sx={{ m: 'auto 0' }} variant="h6" color="text.secondary">
              {item.time}
            </TimelineOppositeContent>
            <TimelineSeparator>
              <TimelineConnector />
              <TimelineDot color={item.type === 'work' ? 'primary' : 'secondary'}>
                {item.type === 'work' ? <WorkIcon /> : <SchoolIcon />}
              </TimelineDot>
              <TimelineConnector />
            </TimelineSeparator>
            <TimelineContent sx={{ py: 2, px: 2 }}>
              <TiltCard onClick={() => handleOpen(item)}>
                <Paper elevation={3} sx={{ p: 2, border: '1px solid' }}>
                  <Typography variant="h6" color="primary" sx={{ mb: 1 }}>
                    {item.title}
                  </Typography>
                  <Typography variant="subtitle1" sx={{ mb: 1 }}>
                    {item.company}
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 2 }}>
                    {item.description}
                  </Typography>
                  {item.skills && item.skills.length > 0 && (
                    <Stack
                      direction="row"
                      sx={{
                        gap: 1,
                        width: '100%',
                        flexWrap: 'wrap',
                        justifyContent:
                          isDesktop && itemIndex % 2 === 1 ? 'flex-end' : 'flex-start',
                      }}
                    >
                      {item.skills.map((skill, skillIndex) => {
                        const skillId = `${itemIndex}-${skillIndex}`;
                        return (
                          <Chip
                            key={skillId}
                            label={skill}
                            size="small"
                            variant="filled"
                            color="default"
                          />
                        );
                      })}
                    </Stack>
                  )}
                </Paper>
              </TiltCard>
            </TimelineContent>
          </TimelineItem>
        ))}
      </Timeline>

      <Dialog open={Boolean(selectedItem)} onClose={handleClose} fullWidth maxWidth="sm">
        <DialogTitle sx={{ m: 0, p: 2, pr: 6, fontWeight: 'bold' }}>
          <Typography variant="subtitle1">{displayItem?.time}</Typography>
          <Typography variant="h6" color="primary" sx={{ mb: 1 }}>
            {displayItem?.title}
          </Typography>
          <Typography variant="subtitle1" sx={{ mb: 1 }}>
            {displayItem?.company}
          </Typography>
          <Typography variant="body2" sx={{ mb: 1 }}>
            {displayItem?.description}
          </Typography>
          {displayItem?.skills && displayItem?.skills.length > 0 && (
            <Stack
              direction="row"
              sx={{
                gap: 1,
                width: '100%',
                flexWrap: 'wrap',
              }}
            >
              {displayItem.skills.map((skill, skillIndex) => {
                const skillId = `${skillIndex}`;
                return (
                  <Chip key={skillId} label={skill} size="small" variant="filled" color="default" />
                );
              })}
            </Stack>
          )}
          <IconButton
            onClick={handleClose}
            sx={{
              position: 'absolute',
              right: 8,
              top: 8,
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        {displayItem?.details && displayItem?.details.length > 0 && (
          <DialogContent dividers>
            <Typography variant="h6" gutterBottom sx={{ fontSize: '1rem', fontWeight: 'bold' }}>
              Details:
            </Typography>
            <Box component="ul" sx={{ pl: 2, m: 0 }}>
              {displayItem?.details.map((detail, detailIndex) => {
                const detailId = `${displayItem.title}-${detailIndex}`;
                return (
                  <Box component="li" key={detailId} sx={{ mb: 1 }}>
                    <Typography variant="body2">{detail}</Typography>
                  </Box>
                );
              })}
            </Box>
          </DialogContent>
        )}
      </Dialog>
    </Box>
  );
}
