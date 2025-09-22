import React from 'react';
import { Container, Paper, Typography, Box, Chip, Grid } from '@mui/material';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

const AdminProfile = () => {
  const { user } = useAuth();

  return (
    <>
      <Navbar />
      <Container maxWidth="md" sx={{ py: 3 }}>
        <Typography variant="h4" gutterBottom>
          Admin Profile
        </Typography>
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Account
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
                <Chip label={`Username: ${user?.username || ''}`} />
                <Chip label={`Email: ${user?.email || ''}`} />
                <Chip label={`Role: ${user?.role || 'admin'}`} color="primary" />
                <Chip label={`Active: ${user?.isActive ? 'Yes' : 'No'}`} color={user?.isActive ? 'success' : 'default'} />
              </Box>
            </Paper>
          </Grid>

          <Grid item xs={12}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Quick Links
              </Typography>
              <Typography>
                Use the Admin Dashboard to review flagged messages, manage users, and view analytics.
              </Typography>
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </>
  );
};

export default AdminProfile;


