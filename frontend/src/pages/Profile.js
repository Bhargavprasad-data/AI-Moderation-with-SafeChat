import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  Alert,
  CircularProgress,
  Chip,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon
} from '@mui/material';
import {
  Person as PersonIcon,
  Email as EmailIcon,
  Warning as WarningIcon,
  Block as BlockIcon,
  Message as MessageIcon,
  CheckCircle as CheckCircleIcon
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { messageService } from '../services/messageService';

const Profile = () => {
  const { user, updateProfile } = useAuth();
  
  const [formData, setFormData] = useState({
    username: '',
    email: ''
  });
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [myMessages, setMyMessages] = useState([]);
  const [flaggedMessages, setFlaggedMessages] = useState([]);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        username: user.username || '',
        email: user.email || ''
      });
      loadUserMessages();
    }
  }, [user]);

  const loadUserMessages = async () => {
    try {
      setIsLoadingMessages(true);
      const [myMessagesRes, flaggedRes] = await Promise.all([
        messageService.getMyMessages(1, 10),
        messageService.getFlaggedMessages()
      ]);
      
      setMyMessages(myMessagesRes.data.messages);
      setFlaggedMessages(flaggedRes.data.messages);
    } catch (error) {
      console.error('Failed to load user messages:', error);
    } finally {
      setIsLoadingMessages(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    setSuccess('');

    try {
      const result = await updateProfile(formData);
      if (result.success) {
        setSuccess('Profile updated successfully');
        setIsEditing(false);
      } else {
        setError(result.error);
      }
    } catch (error) {
      setError('Failed to update profile');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      username: user.username || '',
      email: user.email || ''
    });
    setIsEditing(false);
    setError('');
    setSuccess('');
  };

  const formatTimestamp = (timestamp) => {
    return new Date(timestamp).toLocaleString();
  };

  const getLabelColor = (label) => {
    switch (label) {
      case 'SAFE':
        return 'success';
      case 'HARASSMENT':
        return 'error';
      case 'HATE_SPEECH':
        return 'error';
      case 'PROFANITY':
        return 'warning';
      case 'THREAT':
        return 'error';
      default:
        return 'default';
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 3 }}>
      <Typography variant="h4" gutterBottom>
        Profile
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>
          {success}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Profile Information */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Profile Information
            </Typography>

            <Box component="form" onSubmit={handleSubmit}>
              <TextField
                fullWidth
                margin="normal"
                label="Username"
                name="username"
                value={formData.username}
                onChange={handleChange}
                disabled={!isEditing || isSubmitting}
                required
              />

              <TextField
                fullWidth
                margin="normal"
                label="Email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                disabled={!isEditing || isSubmitting}
                required
              />

              <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
                {!isEditing ? (
                  <Button
                    variant="contained"
                    onClick={() => setIsEditing(true)}
                    startIcon={<PersonIcon />}
                  >
                    Edit Profile
                  </Button>
                ) : (
                  <>
                    <Button
                      type="submit"
                      variant="contained"
                      disabled={isSubmitting}
                      startIcon={isSubmitting ? <CircularProgress size={20} /> : <CheckCircleIcon />}
                    >
                      {isSubmitting ? 'Saving...' : 'Save Changes'}
                    </Button>
                    <Button
                      variant="outlined"
                      onClick={handleCancel}
                      disabled={isSubmitting}
                    >
                      Cancel
                    </Button>
                  </>
                )}
              </Box>
            </Box>
          </Paper>
        </Grid>

        {/* Account Status */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Account Status
            </Typography>

            <List>
              <ListItem>
                <ListItemIcon>
                  <PersonIcon color="primary" />
                </ListItemIcon>
                <ListItemText
                  primary="Role"
                  secondary={
                    <Chip
                      label={user?.role || 'User'}
                      color={user?.role === 'admin' ? 'primary' : 'default'}
                      size="small"
                    />
                  }
                />
              </ListItem>

              <ListItem>
                <ListItemIcon>
                  <WarningIcon color="warning" />
                </ListItemIcon>
                <ListItemText
                  primary="Warning Count"
                  secondary={user?.warningCount || 0}
                />
              </ListItem>

              {user?.isMuted && (
                <ListItem>
                  <ListItemIcon>
                    <BlockIcon color="error" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Account Status"
                    secondary={
                      <Box>
                        <Chip
                          label="Muted"
                          color="error"
                          size="small"
                          sx={{ mr: 1 }}
                        />
                        {user?.muteExpiry && (
                          <Typography variant="caption" color="text.secondary">
                            Until: {formatTimestamp(user.muteExpiry)}
                          </Typography>
                        )}
                      </Box>
                    }
                  />
                </ListItem>
              )}

              <ListItem>
                <ListItemIcon>
                  <EmailIcon color="info" />
                </ListItemIcon>
                <ListItemText
                  primary="Email Verified"
                  secondary="Yes"
                />
              </ListItem>
            </List>
          </Paper>
        </Grid>

        {/* Recent Messages - hide for admins */}
        {user?.role !== 'admin' && (
          <Grid item xs={12}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Recent Messages
              </Typography>

              {isLoadingMessages ? (
                <Box display="flex" justifyContent="center" py={3}>
                  <CircularProgress />
                </Box>
              ) : (
                <List>
                  {myMessages.length === 0 ? (
                    <Typography color="text.secondary" align="center" py={2}>
                      No messages sent yet
                    </Typography>
                  ) : (
                    myMessages.map((message, index) => (
                      <React.Fragment key={message._id || index}>
                        <ListItem>
                          <ListItemIcon>
                            <MessageIcon color="primary" />
                          </ListItemIcon>
                          <ListItemText
                            primary={message.content}
                            secondary={
                              <Box>
                                <Typography variant="caption" color="text.secondary">
                                  {formatTimestamp(message.timestamp)}
                                </Typography>
                                <Box sx={{ mt: 0.5 }}>
                                  <Chip
                                    label={message.label}
                                    color={getLabelColor(message.label)}
                                    size="small"
                                    variant={message.flagged ? 'filled' : 'outlined'}
                                    sx={{ mr: 1 }}
                                  />
                                  {message.flagged && (
                                    <Chip
                                      label="Flagged"
                                      color="warning"
                                      size="small"
                                    />
                                  )}
                                </Box>
                              </Box>
                            }
                          />
                        </ListItem>
                        {index < myMessages.length - 1 && <Divider />}
                      </React.Fragment>
                    ))
                  )}
                </List>
              )}
            </Paper>
          </Grid>
        )}

        {/* Flagged Messages */}
        {user?.role !== 'admin' && flaggedMessages.length > 0 && (
          <Grid item xs={12}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom color="warning.main">
                Flagged Messages ({flaggedMessages.length})
              </Typography>

              <Alert severity="warning" sx={{ mb: 2 }}>
                These messages were flagged by our AI system. Please review them and ensure your future messages follow our community guidelines.
              </Alert>

              <List>
                {flaggedMessages.map((message, index) => (
                  <React.Fragment key={message._id || index}>
                    <ListItem>
                      <ListItemIcon>
                        <WarningIcon color="warning" />
                      </ListItemIcon>
                      <ListItemText
                        primary={message.content}
                        secondary={
                          <Box>
                            <Typography variant="caption" color="text.secondary">
                              {formatTimestamp(message.timestamp)}
                            </Typography>
                            <Box sx={{ mt: 0.5 }}>
                              <Chip
                                label={message.label}
                                color={getLabelColor(message.label)}
                                size="small"
                                sx={{ mr: 1 }}
                              />
                              <Typography variant="caption" color="text.secondary">
                                Confidence: {(message.confidence * 100).toFixed(1)}%
                              </Typography>
                            </Box>
                          </Box>
                        }
                      />
                    </ListItem>
                    {index < flaggedMessages.length - 1 && <Divider />}
                  </React.Fragment>
                ))}
              </List>
            </Paper>
          </Grid>
        )}
      </Grid>
    </Container>
  );
};

export default Profile;
