import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Container, Paper, TextField, Button, Typography, Box, Alert, CircularProgress } from '@mui/material';
import { useAuth } from '../context/AuthContext';

const AdminLogin = () => {
  const { login, isLoading, error, clearError } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [submitting, setSubmitting] = useState(false);

  const onChange = (e) => {
    clearError();
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const res = await login(form);
    setSubmitting(false);
    if (res.success) navigate('/admin');
  };

  return (
    <Container component="main" maxWidth="sm">
      <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Paper sx={{ p: 4, width: '100%', maxWidth: 420 }} elevation={3}>
          <Typography variant="h4" gutterBottom>Admin Login</Typography>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <Box component="form" onSubmit={onSubmit}>
            <TextField fullWidth margin="normal" label="Username or Email" name="username" value={form.username} onChange={onChange} autoFocus />
            <TextField fullWidth margin="normal" label="Password" name="password" type="password" value={form.password} onChange={onChange} />
            <Button type="submit" fullWidth variant="contained" sx={{ mt: 2 }} disabled={submitting || isLoading}>
              {submitting ? <CircularProgress size={20} /> : 'Login'}
            </Button>
            <Typography variant="body2" sx={{ mt: 2 }}>
              Need an account? <Link to="/admin/signup">Admin signup</Link>
            </Typography>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
};

export default AdminLogin;


