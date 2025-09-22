import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Container, Paper, TextField, Button, Typography, Box, Alert, CircularProgress } from '@mui/material';
import { useAuth } from '../context/AuthContext';

const AdminSignup = () => {
  const { signup, isLoading, error, clearError } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);

  const onChange = (e) => {
    clearError();
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const res = await signup({ ...form, role: 'admin' });
    setSubmitting(false);
    if (res.success) navigate('/admin');
  };

  return (
    <Container component="main" maxWidth="sm">
      <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Paper sx={{ p: 4, width: '100%', maxWidth: 420 }} elevation={3}>
          <Typography variant="h4" gutterBottom>Admin Signup</Typography>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <Box component="form" onSubmit={onSubmit}>
            <TextField fullWidth margin="normal" label="Username" name="username" value={form.username} onChange={onChange} />
            <TextField fullWidth margin="normal" label="Email" name="email" type="email" value={form.email} onChange={onChange} />
            <TextField fullWidth margin="normal" label="Password" name="password" type="password" value={form.password} onChange={onChange} />
            <Button type="submit" fullWidth variant="contained" sx={{ mt: 2 }} disabled={submitting || isLoading}>
              {submitting ? <CircularProgress size={20} /> : 'Create Admin Account'}
            </Button>
            <Typography variant="body2" sx={{ mt: 2 }}>
              Already admin? <Link to="/admin/login">Login</Link>
            </Typography>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
};

export default AdminSignup;


