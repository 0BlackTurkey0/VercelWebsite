import emailjs from '@emailjs/browser';
import SendIcon from '@mui/icons-material/Send';
import {
  Box,
  TextField,
  Button,
  Typography,
  Container,
  Alert,
  CircularProgress,
} from '@mui/material';
import { useState } from 'react';

import { EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, EMAILJS_PUBLIC_KEY } from '../constants';

Contact.order = 4;

export default function Contact() {
  const [status, setStatus] = useState<string>('');
  const [severity, setSeverity] = useState<'success' | 'error' | ''>('');
  const [loading, setLoading] = useState<boolean>(false);

  const sendEmail = (
    e: React.BaseSyntheticEvent<SubmitEvent, HTMLFormElement, HTMLFormElement>,
  ) => {
    e.preventDefault();

    const formElement = e.currentTarget;
    if (!formElement) return;

    setLoading(true);
    setStatus('');
    setSeverity('');

    const formData = new FormData(formElement);

    const templateParams = {
      user_name: formData.get('user_name'),
      user_email: formData.get('user_email'),
      title: formData.get('title'),
      message: formData.get('message'),
      time: new Date().toLocaleString('zh-TW', {
        timeZone: 'Asia/Taipei',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      }),
    };

    emailjs
      .send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams, {
        publicKey: EMAILJS_PUBLIC_KEY,
      })
      .then(
        () => {
          setLoading(false);
          setSeverity('success');
          setStatus('Message sent successfully!');
          formElement.reset();
        },
        (error) => {
          setLoading(false);
          setSeverity('error');
          setStatus(`Failed to send: ${error instanceof Error ? error.message : 'Unknown error'}`);
        },
      );
  };

  return (
    <Container maxWidth="sm">
      <Box
        component="form"
        onSubmit={sendEmail}
        sx={{
          mt: 8,
          p: 3,
          boxShadow: 3,
          borderRadius: 2,
          backgroundColor: 'background.paper',
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
        }}
      >
        <Typography variant="h4" component="h2" align="center" gutterBottom>
          Contact Me
        </Typography>

        <TextField
          label="Name"
          name="user_name"
          variant="outlined"
          fullWidth
          required
          disabled={loading}
        />

        <TextField
          label="Email Address"
          name="user_email"
          type="email"
          variant="outlined"
          fullWidth
          required
          disabled={loading}
        />

        <TextField
          label="Title"
          name="title"
          variant="outlined"
          fullWidth
          required
          disabled={loading}
        />

        <TextField
          label="Message"
          name="message"
          variant="outlined"
          fullWidth
          required
          multiline
          rows={4}
          disabled={loading}
        />

        <Button
          type="submit"
          variant="contained"
          color="primary"
          size="large"
          endIcon={loading ? <CircularProgress size={20} color="inherit" /> : <SendIcon />}
          disabled={loading}
          sx={{ mt: 1 }}
        >
          {loading ? 'Sending...' : 'Send Message'}
        </Button>

        {status && severity && (
          <Alert severity={severity as 'success' | 'error'} sx={{ mt: 2 }}>
            {status}
          </Alert>
        )}
      </Box>
    </Container>
  );
}
