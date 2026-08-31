import { Typography, Avatar, Box } from '@mui/material';

import photo from '../assets/photo.jpg';
import { LeetCodeStatsCard, TypewriterMui } from '../components';
import { FULLNAME, LEETCODEUSER } from '../constants';

Home.order = 1;

export default function Home() {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '50px',
        py: 8,
        gap: 1,
      }}
    >
      <Avatar
        alt="User"
        src={photo}
        sx={{
          width: 160,
          height: 160,
          border: '3px solid',
          borderColor: 'dark',
          '& .MuiAvatar-img': {
            transform: 'scale(1.3)',
            objectFit: 'cover',
            objectPosition: '0% -30%',
          },
        }}
      />
      <Typography variant="h5">{FULLNAME}</Typography>
      <TypewriterMui variant="h6" interval={100}>
        Graduate Software Engineer
      </TypewriterMui>
      <Box sx={{ width: '100%', display: 'flex', justifyContent: 'center', mt: 4 }}>
        <LeetCodeStatsCard username={LEETCODEUSER} />
      </Box>
    </Box>
  );
}
