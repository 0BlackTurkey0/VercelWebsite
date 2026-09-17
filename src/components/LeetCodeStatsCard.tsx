import CodeIcon from '@mui/icons-material/Code';
import LaunchIcon from '@mui/icons-material/Launch';
import {
  Alert,
  Card,
  CardContent,
  Tooltip,
  IconButton,
  Typography,
  Box,
  CircularProgress,
  Divider,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { useState, useEffect } from 'react';

interface QuestionCount {
  difficulty: 'All' | 'Easy' | 'Medium' | 'Hard';
  count: number;
}

interface SubmissionStats {
  difficulty: 'All' | 'Easy' | 'Medium' | 'Hard';
  count: number;
  submissions: number;
}

interface BeatsStats {
  difficulty: 'Easy' | 'Medium' | 'Hard';
  percentage: number;
}

interface QuestionProgressV2 {
  totalQuestionBeatsPercentage: number;
}

interface LeetCodeData {
  allQuestionsCount: QuestionCount[];
  matchedUser: {
    submitStats: {
      acSubmissionNum: SubmissionStats[];
    };
    problemsSolvedBeatsStats: BeatsStats[];
  };
  userProfileUserQuestionProgressV2: QuestionProgressV2;
}

const LEETCODE_QUERY = `
  query userProblemsSolved($username: String!) {
    allQuestionsCount {
      difficulty
      count
    }
    matchedUser(username: $username) {
      submitStats {
        acSubmissionNum {
          difficulty
          count
          submissions
        }
      }
      problemsSolvedBeatsStats {
        difficulty
        percentage 
      }
    }
    userProfileUserQuestionProgressV2(userSlug: $username) {
      totalQuestionBeatsPercentage
    }
  }
`;

export default function LeetCodeStatsCard({ username }: { username: string }) {
  const [data, setData] = useState<LeetCodeData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchLeetCodeStats = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch('/api/leetcode/graphql', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            query: LEETCODE_QUERY,
            variables: { username },
          }),
        });

        if (!response.ok) {
          throw new Error(`HTTP Error! Status Code: ${response.status}`);
        }

        const jsonResult = await response.json();

        if (jsonResult.errors) {
          throw new Error(jsonResult.errors[0].message || 'GraphQL Error');
        }

        if (!jsonResult.data?.matchedUser) {
          throw new Error(`User "${username}" not found on LeetCode`);
        }

        setData(jsonResult.data);
      } catch (err: unknown) {
        const message =
          err instanceof Error
            ? err.message
            : 'Failed to fetch LeetCode data, please check your network or CORS settings';
        setError(message);
      } finally {
        setLoading(false);
      }
    };

    if (username) {
      fetchLeetCodeStats();
    }
  }, [username]);

  if (loading) {
    return (
      <Card
        sx={{
          maxWidth: 450,
          borderRadius: 4,
          bgcolor: '#1e1e1e',
          p: 4,
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <CircularProgress sx={{ color: '#ffa116' }} />
      </Card>
    );
  }

  if (error || !data) {
    return (
      <Card sx={{ maxWidth: 450, borderRadius: 4, bgcolor: '#1e1e1e', p: 1 }}>
        <CardContent>
          <Alert severity="error" sx={{ bgcolor: '#2c1515', color: '#ff8888', borderRadius: 2 }}>
            {error}
          </Alert>
        </CardContent>
      </Card>
    );
  }

  const { allQuestionsCount, matchedUser, userProfileUserQuestionProgressV2 } = data;

  const totalQuestions = allQuestionsCount.find((q) => q.difficulty === 'All')?.count || 1;
  const easyQuestions = allQuestionsCount.find((q) => q.difficulty === 'Easy')?.count || 1;
  const mediumQuestions = allQuestionsCount.find((q) => q.difficulty === 'Medium')?.count || 1;
  const hardQuestions = allQuestionsCount.find((q) => q.difficulty === 'Hard')?.count || 1;

  const solvedStats = matchedUser.submitStats.acSubmissionNum;
  const totalSolved = solvedStats.find((q) => q.difficulty === 'All')?.count || 0;
  const easySolved = solvedStats.find((q) => q.difficulty === 'Easy')?.count || 0;
  const mediumSolved = solvedStats.find((q) => q.difficulty === 'Medium')?.count || 0;
  const hardSolved = solvedStats.find((q) => q.difficulty === 'Hard')?.count || 0;

  const beatsStats = matchedUser.problemsSolvedBeatsStats;
  const easyBeats = beatsStats.find((q) => q.difficulty === 'Easy')?.percentage.toFixed(2) || 0;
  const mediumBeats = beatsStats.find((q) => q.difficulty === 'Medium')?.percentage.toFixed(2) || 0;
  const hardBeats = beatsStats.find((q) => q.difficulty === 'Hard')?.percentage.toFixed(2) || 0;
  const totalBeats = userProfileUserQuestionProgressV2.totalQuestionBeatsPercentage.toFixed(1) || 0;

  const solvePercentage = Math.round((totalSolved / totalQuestions) * 100);

  return (
    <Card
      sx={{
        width: '100%',
        maxWidth: 450,
        borderRadius: 4,
        boxShadow: 3,
        bgcolor: (theme) => alpha(theme.palette.background.paper, 0.5),
        p: 1,
      }}
    >
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
          <CodeIcon sx={{ color: '#ffa116' }} />
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              width: '100%',
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
              My LeetCode Stats
            </Typography>
            <Tooltip title="My LeetCode Profile">
              <IconButton
                component="a"
                href={`https://leetcode.com/u/${username}/`}
                target="_blank"
                rel="noopener noreferrer"
                color="primary"
                aria-label="leetcode"
              >
                <LaunchIcon />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Box
            sx={{
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 110,
              height: 110,
            }}
          >
            <CircularProgress
              variant="determinate"
              value={100}
              size={110}
              thickness={4.5}
              sx={{ color: '#333' }}
            />

            <CircularProgress
              variant="determinate"
              value={solvePercentage}
              size={110}
              thickness={4.5}
              sx={{ color: '#ffa116', position: 'absolute' }}
            />
            <Box sx={{ position: 'absolute', textAlign: 'center' }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 'bold', lineHeight: 1.5 }}>
                {totalSolved}
                <span style={{ fontSize: 12, color: '#666', fontWeight: 'normal' }}>
                  /{totalQuestions}
                </span>
                <span style={{ fontSize: 12, fontWeight: 'normal', display: 'block' }}>
                  (Beats {totalBeats}%)
                </span>
              </Typography>
              <Typography variant="caption" sx={{ color: '#666' }}>
                Solved
              </Typography>
            </Box>
          </Box>

          <Box sx={{ flex: 1, ml: 4, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            <Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2" sx={{ color: '#00b8a3', fontWeight: 'medium' }}>
                  Easy
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                  {easySolved}
                  <span style={{ color: '#666', fontWeight: 'normal' }}> / {easyQuestions}</span>
                  <span style={{ fontWeight: 'normal' }}> (Beats {easyBeats}%)</span>
                </Typography>
              </Box>
              <Box
                sx={{
                  width: '100%',
                  height: 6,
                  bgcolor: '#333',
                  borderRadius: 3,
                  mt: 0.5,
                  overflow: 'hidden',
                }}
              >
                <Box
                  sx={{
                    width: `${(easySolved / easyQuestions) * 100}%`,
                    height: '100%',
                    bgcolor: '#00b8a3',
                    borderRadius: 3,
                  }}
                />
              </Box>
            </Box>

            <Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2" sx={{ color: '#ffc01e', fontWeight: 'medium' }}>
                  Medium
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                  {mediumSolved}
                  <span style={{ color: '#666', fontWeight: 'normal' }}> / {mediumQuestions}</span>
                  <span style={{ fontWeight: 'normal' }}> (Beats {mediumBeats}%)</span>
                </Typography>
              </Box>
              <Box
                sx={{
                  width: '100%',
                  height: 6,
                  bgcolor: '#333',
                  borderRadius: 3,
                  mt: 0.5,
                  overflow: 'hidden',
                }}
              >
                <Box
                  sx={{
                    width: `${(mediumSolved / mediumQuestions) * 100}%`,
                    height: '100%',
                    bgcolor: '#ffc01e',
                    borderRadius: 3,
                  }}
                />
              </Box>
            </Box>

            <Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2" sx={{ color: '#ff2d55', fontWeight: 'medium' }}>
                  Hard
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                  {hardSolved}
                  <span style={{ color: '#666', fontWeight: 'normal' }}> / {hardQuestions}</span>
                  <span style={{ fontWeight: 'normal' }}> (Beats {hardBeats}%)</span>
                </Typography>
              </Box>
              <Box
                sx={{
                  width: '100%',
                  height: 6,
                  bgcolor: '#333',
                  borderRadius: 3,
                  mt: 0.5,
                  overflow: 'hidden',
                }}
              >
                <Box
                  sx={{
                    width: `${(hardSolved / hardQuestions) * 100}%`,
                    height: '100%',
                    bgcolor: '#ff2d55',
                    borderRadius: 3,
                  }}
                />
              </Box>
            </Box>
          </Box>
        </Box>

        <Divider sx={{ bgcolor: '#333', my: 2 }} />

        <Typography variant="body2" align="center" sx={{ color: '#666' }}>
          Total progress: Completed <strong> {solvePercentage}% </strong> of all site problems
        </Typography>
      </CardContent>
    </Card>
  );
}
