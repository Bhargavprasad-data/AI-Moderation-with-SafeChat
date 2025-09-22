import React, { useState, useEffect, useRef } from 'react';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  List,
  ListItem,
  ListItemText,
  Chip,
  Alert,
  CircularProgress,
  IconButton,
  Tooltip,
  Divider
} from '@mui/material';
import {
  Send as SendIcon,
  Warning as WarningIcon,
  Block as BlockIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { messageService } from '../services/messageService';

const Chat = () => {
  const { user } = useAuth();
  const { socket, isConnected, sendMessage } = useSocket();
  
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);

  // Scroll to bottom when new messages arrive
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Load messages when user changes (no rooms)
  useEffect(() => {
    setPage(1);
    loadMessages('reset');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.username]);

  // Socket event listeners
  useEffect(() => {
    if (socket) {
      socket.on('new_message', (message) => {
        setMessages(prev => [...prev, message]);
      });

      socket.on('error', (error) => {
        setError(error.message);
      });

      return () => {
        socket.off('new_message');
        socket.off('error');
      };
    }
  }, [socket]);

  const loadMessages = async (mode = 'append') => {
    try {
      setIsLoading(true);
      const payload = await messageService.getMessages(page, 50);
      const apiMessages = payload?.data?.messages || payload?.messages || [];
      const normalized = apiMessages.map((m) => ({
        id: m.id || m._id,
        content: m.content,
        sender: m.senderName || (typeof m.sender === 'object' && m.sender !== null ? (m.sender.username || m.sender._id) : m.sender),
        label: m.label,
        confidence: m.confidence ?? 0,
        flagged: !!m.flagged,
        isVisible: m.isVisible !== false,
        timestamp: m.timestamp || m.createdAt || m.updatedAt || Date.now()
      }));
      setMessages(mode === 'reset' ? normalized : normalized);
      const pagination = payload?.data?.pagination || payload?.pagination || {};
      setHasMore(!!pagination.hasNext);
    } catch (error) {
      setError('Failed to load messages');
    } finally {
      setIsLoading(false);
    }
  };

  const loadMoreMessages = async () => {
    if (!hasMore || isLoading) return;
    
    try {
      const payload = await messageService.getMessages(page + 1, 50);
      const apiMessages = payload?.data?.messages || payload?.messages || [];
      const normalized = apiMessages.map((m) => ({
        id: m.id || m._id,
        content: m.content,
        sender: m.senderName || (typeof m.sender === 'object' && m.sender !== null ? (m.sender.username || m.sender._id) : m.sender),
        label: m.label,
        confidence: m.confidence ?? 0,
        flagged: !!m.flagged,
        isVisible: m.isVisible !== false,
        timestamp: m.timestamp || m.createdAt || m.updatedAt || Date.now()
      }));
      setMessages(prev => [...normalized, ...prev]);
      setPage(prev => prev + 1);
      const pagination = payload?.data?.pagination || payload?.pagination || {};
      setHasMore(!!pagination.hasNext);
    } catch (error) {
      setError('Failed to load more messages');
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    
    if (!newMessage.trim() || isSending) return;
    
    if (user?.isMuted) {
      setError('You are currently muted and cannot send messages');
      return;
    }

    setIsSending(true);
    setError('');

    try {
      // Send via WebSocket
      sendMessage(newMessage.trim());
      setNewMessage('');
    } catch (error) {
      setError('Failed to send message');
    } finally {
      setIsSending(false);
    }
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

  const formatTimestamp = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString();
  };

  const handleRefresh = () => {
    setPage(1);
    loadMessages('reset');
  };

  if (isLoading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="60vh"
      >
        <CircularProgress size={60} />
      </Box>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 3 }}>
      <Paper elevation={3} sx={{ height: '70vh', display: 'flex', flexDirection: 'column' }}>
        {/* Header */}
        <Box
          sx={{
            p: 2,
            borderBottom: 1,
            borderColor: 'divider',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}
        >
          <Typography variant="h6" component="h1">
            AI Moderation Chat
          </Typography>
          
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Chip
              label={isConnected ? 'Connected' : 'Disconnected'}
              color={isConnected ? 'success' : 'error'}
              size="small"
            />
            {/* <TextField
              size="small"
              value={room}
              onChange={(e) => setRoom(e.target.value.trim() || 'general')}
              placeholder="Room name"
              sx={{ width: 180 }}
            /> */}
            
            <Tooltip title="Refresh Messages">
              <IconButton onClick={handleRefresh} size="small">
                <RefreshIcon />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>

        {/* Messages */}
        <Box
          ref={messagesContainerRef}
          sx={{
            flex: 1,
            overflow: 'auto',
            p: 1
          }}
        >
          {hasMore && (
            <Box textAlign="center" py={1}>
              <Button
                variant="outlined"
                size="small"
                onClick={loadMoreMessages}
                disabled={isLoading}
              >
                Load More Messages
              </Button>
            </Box>
          )}

          <List>
            {messages.map((message, index) => {
              const isUser = message.sender === user?.username;
              return (
                <React.Fragment key={message.id || index}>
                  <ListItem
                    sx={{
                      flexDirection: 'column',
                      alignItems: isUser ? 'flex-start' : 'flex-end',
                      py: 1
                    }}
                  >
                    <Box sx={{ width: '100%', display: 'flex', justifyContent: isUser ? 'flex-start' : 'flex-end' }}>
                      <Box sx={{ width: '100%', maxWidth: '75%' }}>
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1,
                            mb: 0.5,
                            justifyContent: isUser ? 'flex-start' : 'flex-end'
                          }}
                        >
                          {isUser && (
                            <Typography
                              variant="subtitle2"
                              sx={{
                                fontWeight: 'bold',
                                color: 'primary.main'
                              }}
                            >
                              {message.sender}
                            </Typography>
                          )}

                          <Typography variant="caption" color="text.secondary">
                            {formatTimestamp(message.timestamp)}
                          </Typography>

                          <Chip
                            label={message.label}
                            color={getLabelColor(message.label)}
                            size="small"
                            variant={message.flagged ? 'filled' : 'outlined'}
                          />

                          {message.flagged && (
                            <Tooltip title="This message was flagged by AI">
                              <WarningIcon color="warning" fontSize="small" />
                            </Tooltip>
                          )}

                          {!message.isVisible && (
                            <Tooltip title="This message is hidden pending review">
                              <BlockIcon color="error" fontSize="small" />
                            </Tooltip>
                          )}

                          {!isUser && (
                            <Typography
                              variant="subtitle2"
                              sx={{
                                fontWeight: 'bold',
                                color: 'text.primary'
                              }}
                            >
                              {message.sender}
                            </Typography>
                          )}
                        </Box>

                        <Box
                          sx={{
                            alignSelf: isUser ? 'flex-start' : 'flex-end',
                            bgcolor: isUser ? 'grey.100' : 'primary.light',
                            color: isUser ? 'text.primary' : 'primary.contrastText',
                            px: 1.5,
                            py: 1,
                            borderRadius: 2
                          }}
                        >
                          <Typography
                            variant="body1"
                            className="chat-message"
                            sx={{
                              opacity: message.isVisible ? 1 : 0.5,
                              fontStyle: !message.isVisible ? 'italic' : 'normal',
                              textAlign: isUser ? 'left' : 'right'
                            }}
                          >
                            {message.content}
                          </Typography>
                        </Box>

                        {message.confidence > 0 && (
                          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', textAlign: isUser ? 'left' : 'right', mt: 0.5 }}>
                            Confidence: {(message.confidence * 100).toFixed(0)}%
                          </Typography>
                        )}

                        {message.flagged && (
                          <Typography variant="caption" color="error" sx={{ display: 'block', textAlign: isUser ? 'left' : 'right' }}>
                            Action: Message blocked / user warned / flagged for admin review
                          </Typography>
                        )}
                      </Box>
                    </Box>
                  </ListItem>

                  {index < messages.length - 1 && <Divider />}
                </React.Fragment>
              );
            })}
          </List>
          
          <div ref={messagesEndRef} />
        </Box>

        {/* Error Alert */}
        {error && (
          <Alert
            severity="error"
            sx={{ m: 2 }}
            onClose={() => setError('')}
          >
            {error}
          </Alert>
        )}

        {/* Message Input */}
        <Box
          component="form"
          onSubmit={handleSendMessage}
          sx={{
            p: 2,
            borderTop: 1,
            borderColor: 'divider',
            display: 'flex',
            gap: 1
          }}
        >
          <TextField
            fullWidth
            variant="outlined"
            placeholder={
              user?.isMuted 
                ? "You are muted and cannot send messages" 
                : "Type your message..."
            }
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            disabled={isSending || user?.isMuted}
            multiline
            maxRows={3}
          />
          
          <Button
            type="submit"
            variant="contained"
            disabled={!newMessage.trim() || isSending || user?.isMuted}
            startIcon={isSending ? <CircularProgress size={20} /> : <SendIcon />}
            sx={{ minWidth: 100 }}
          >
            {isSending ? 'Sending...' : 'Send'}
          </Button>
          <Button
            type="button"
            variant="outlined"
            color="warning"
            onClick={async () => {
              try {
                await messageService.clearMyMessages();
                setMessages([]);
                setPage(1);
              } catch (e) {
                setError('Failed to start new chat');
              }
            }}
            sx={{ minWidth: 140 }}
          >
            New Chat
          </Button>
        </Box>
      </Paper>
    </Container>
  );
};

export default Chat;
