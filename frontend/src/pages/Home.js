import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Box, Typography, Button, Grid, Paper, Card, CardContent, Stack, Divider } from '@mui/material';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  // Simple IntersectionObserver to add in-view class
  useEffect(() => {
    const elements = document.querySelectorAll('.reveal');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
          }
        });
      },
      { threshold: 0.15 }
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <Navbar />
      <Container maxWidth="lg" sx={{ py: 6 }}>
        {/* Hero */}
        <Grid container spacing={4} className="reveal">
          <Grid item xs={12} md={7}>
            <Typography variant="h2" gutterBottom>
              AI Moderation Chat
            </Typography>
            <Typography variant="h5" color="text.secondary" paragraph>
              Keep conversations safe and respectful with real-time AI moderation.
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
              {isAuthenticated ? (
                <Button variant="contained" size="large" onClick={() => navigate('/chat')}>
                  Go to Chat
                </Button>
              ) : (
                <>
                  <Button variant="contained" size="large" onClick={() => navigate('/login')}>
                    Login to Chat
                  </Button>
                  <Button variant="outlined" size="large" onClick={() => navigate('/signup')}>
                    Create Account
                  </Button>
                </>
              )}
            </Box>
          </Grid>
          <Grid item xs={12} md={5} className="reveal">
            <Paper elevation={3} sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Features
              </Typography>
              <Typography variant="body1" sx={{ mb: 1 }}>
                • Real-time toxicity detection and flagging
              </Typography>
              <Typography variant="body1" sx={{ mb: 1 }}>
                • Automatic assistant responses
              </Typography>
              <Typography variant="body1" sx={{ mb: 1 }}>
                • Admin tools and user moderation
              </Typography>
              <Typography variant="body1">
                • Simple, fast, and secure
              </Typography>
            </Paper>
          </Grid>
        </Grid>

        {/* How it works */}
        <Box sx={{ mt: 8 }} className="reveal">
          <Typography variant="h3" gutterBottom>
            How it works
          </Typography>
          <Grid container spacing={3}>
            {[
              {
                title: '1) Type your message',
                body: 'Write naturally. The system supports multi-line messages and detects harmful content.'
              },
              {
                title: '2) AI moderation runs instantly',
                body: 'Messages are classified (SAFE, PROFANITY, HATE_SPEECH, etc.). Harmful content is flagged and may be hidden.'
              },
              {
                title: '3) Assistant replies',
                body: 'A helpful assistant responds to keep the conversation going while maintaining safety.'
              },
              {
                title: '4) Admin oversight',
                body: 'Flagged items can be reviewed by admins for transparency and accountability.'
              }
            ].map((item, idx) => (
              <Grid key={idx} item xs={12} md={6} className="reveal">
                <Card elevation={2}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      {item.title}
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                      {item.body}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* Detailed capabilities */}
        <Box sx={{ mt: 8 }} className="reveal">
          <Typography variant="h3" gutterBottom>
            Capabilities
          </Typography>
          <Grid container spacing={3}>
            {[
              'Real-time classification with SAFE fallback if AI is unavailable',
              'Confidence scoring to indicate model certainty',
              'Per-user chat history with one-click “New Chat” to archive',
              'Client-server WebSocket messaging for instant updates',
              'Role-based admin area to monitor flagged content',
              'Responsive, accessible UI built with Material UI'
            ].map((cap, idx) => (
              <Grid key={idx} item xs={12} md={6} className="reveal">
                <Paper elevation={1} sx={{ p: 2 }}>
                  <Typography variant="body1">• {cap}</Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* Security & Privacy */}
        <Box sx={{ mt: 8 }} className="reveal">
          <Typography variant="h3" gutterBottom>
            Security & Privacy
          </Typography>
          <Stack spacing={2}>
            <Typography variant="body1">
              • Authenticated access is required for chat. Tokens are attached to API requests.
            </Typography>
            <Typography variant="body1">
              • Harmful content can be hidden from view and reviewed by admins.
            </Typography>
            <Typography variant="body1">
              • “New Chat” archives your history so it won’t reappear on refresh or re-login.
            </Typography>
          </Stack>
        </Box>

        {/* Quick start */}
        <Box sx={{ mt: 8 }} className="reveal">
          <Typography variant="h3" gutterBottom>
            Get started
          </Typography>
          <Paper elevation={0} sx={{ p: 3, bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider' }}>
            <Stack spacing={2}>
              <Typography variant="body1">1) Create an account or log in</Typography>
              <Typography variant="body1">2) Open the chat and start messaging</Typography>
              <Typography variant="body1">3) Use “New Chat” anytime to clear your thread</Typography>
            </Stack>
            <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
              <Button variant="contained" onClick={() => navigate('/login')}>Login</Button>
              <Button variant="outlined" onClick={() => navigate('/signup')}>Sign up</Button>
            </Box>
          </Paper>
        </Box>

        {/* FAQ */}
        <Box sx={{ mt: 8, mb: 8 }} className="reveal">
          <Typography variant="h3" gutterBottom>
            FAQ
          </Typography>
          <Paper elevation={0} sx={{ p: 3, bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider' }}>
            <Stack spacing={2}>
              <Box>
                <Typography variant="h6">Does the assistant store my messages?</Typography>
                <Typography variant="body2" color="text.secondary">
                  Your messages are tied to your account for your chat history. Use “New Chat” to archive them.
                </Typography>
              </Box>
              <Divider />
              <Box>
                <Typography variant="h6">Can I use the app on mobile?</Typography>
                <Typography variant="body2" color="text.secondary">
                  Yes. The UI is responsive and works on phones, tablets, and desktops.
                </Typography>
              </Box>
              <Divider />
              <Box>
                <Typography variant="h6">What happens to harmful content?</Typography>
                <Typography variant="body2" color="text.secondary">
                  Harmful messages are flagged and may be hidden. Admins can review and take action.
                </Typography>
              </Box>
            </Stack>
          </Paper>
        </Box>
        <Typography  sx={{ paddingLeft:'840px' , color:'#0048BA', fontSize:'1.1rem',}}>Implemented by Bhargavprasad Vana</Typography>
      </Container>
    </>
  );
};

export default Home;


