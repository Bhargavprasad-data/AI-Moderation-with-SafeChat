import React, { useEffect, useState } from 'react';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  Button,
  Chip,
  Alert,
  CircularProgress,
  Tabs,
  Tab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { adminService } from '../services/adminService';

const AdminDashboard = () => {
  const { user } = useAuth();
  const { socket, joinAdmin } = useSocket();

  const [tabValue, setTabValue] = useState(0);
  const [dashboardData, setDashboardData] = useState(null);
  const [flaggedMessages, setFlaggedMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [reviewDialog, setReviewDialog] = useState({ open: false, message: null });
  const [reviewAction, setReviewAction] = useState('APPROVED');
  const [reviewNotes, setReviewNotes] = useState('');
  const [filters, setFilters] = useState({ q: '', status: 'all', label: 'all' });
  const [analytics, setAnalytics] = useState(null);
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    loadDashboardData();
    if (socket) {
      joinAdmin();
      socket.on('flagged_message', (message) => {
        setFlaggedMessages(prev => [
          {
            id: message.id,
            content: message.content,
            sender: message.sender,
            label: message.label,
            confidence: message.confidence,
            flagged: true,
            reviewed: false,
            timestamp: message.timestamp
          },
          ...prev
        ]);
      });
      return () => {
        socket.off('flagged_message');
      };
    }
  }, [socket, joinAdmin]);

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      const [dashboard, flagged, usersData, analyticsData, logsData] = await Promise.all([
        adminService.getDashboard(),
        adminService.getFlaggedMessages(1, 50, filters.status, filters.q, filters.label),
        adminService.getUsers(),
        adminService.getAnalytics(),
        adminService.getLogs()
      ]);
      setDashboardData(dashboard.data);
      setFlaggedMessages(flagged.data.messages);
      setUsers(usersData.data.users);
      setAnalytics(analyticsData.data);
      setLogs(logsData.data.logs);
    } catch (e) {
      setError('Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  const applyFilters = async () => {
    try {
      const resp = await adminService.getFlaggedMessages(1, 50, filters.status, filters.q, filters.label);
      const serverMessages = resp?.data?.messages || resp?.messages || [];
      setFlaggedMessages(serverMessages);
    } catch (e) {
      setError('Failed to apply filters');
    }
  };

  const handleReviewMessage = async () => {
    try {
      await adminService.reviewMessage(
        reviewDialog.message.id,
        reviewAction,
        reviewNotes
      );
      setFlaggedMessages(prev => prev.map(m => m.id === reviewDialog.message.id ? { ...m, reviewed: true, reviewAction, adminNotes: reviewNotes } : m));
      setReviewDialog({ open: false, message: null });
      setReviewNotes('');
    } catch (e) {
      setError('Failed to review message');
    }
  };

  const flaggedMessagesColumns = [
    { field: 'sender', headerName: 'Sender', width: 150 },
    { field: 'content', headerName: 'Message', width: 300 },
    { field: 'label', headerName: 'Label', width: 140 },
    {
      field: 'confidence', headerName: 'Confidence', width: 130,
      renderCell: (params) => `${(params.value * 100).toFixed(1)}%`
    },
    { field: 'timestamp', headerName: 'Time', width: 170 },
    {
      field: 'reviewed', headerName: 'Reviewed', width: 120,
      renderCell: (params) => params.value ? 'Yes' : 'No'
    },
    {
      field: 'actions', headerName: 'Actions', width: 280,
      renderCell: (params) => (
        <Box>
          <Button size="small" onClick={() => setReviewDialog({ open: true, message: params.row })}>Review</Button>
          <Button size="small" color="warning" onClick={async () => {
            try {
              await adminService.userAction(params.row.senderId || '', 'WARN');
            } catch { setError('Failed to warn user'); }
          }}>Warn</Button>
          <Button size="small" color="error" onClick={async () => {
            try {
              // requires mapping sender to userId; backend table may need senderId in future
              await adminService.userAction(params.row.senderId || '', 'MUTE', { duration: 60 });
            } catch { setError('Failed to mute user'); }
          }}>Mute 1h</Button>
        </Box>
      )
    }
  ];

  const StatCard = ({ title, value, icon, color = 'primary' }) => (
    <Card>
      <CardContent>
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Box>
            <Typography color="textSecondary" gutterBottom variant="h6">{title}</Typography>
            <Typography variant="h4" component="div">{value}</Typography>
          </Box>
          <Box color={`${color}.main`}>{icon}</Box>
        </Box>
      </CardContent>
    </Card>
  );

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress size={60} />
      </Box>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      <Typography variant="h4" gutterBottom>Admin Dashboard</Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>
      )}

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard title="Total Users" value={dashboardData?.stats.totalUsers || 0} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard title="Total Messages" value={dashboardData?.stats.totalMessages || 0} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard title="Flagged Messages" value={dashboardData?.stats.flaggedMessages || 0} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard title="Pending Reviews" value={dashboardData?.stats.pendingReviews || 0} />
        </Grid>
      </Grid>

      <Paper sx={{ mb: 3 }}>
        <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)}>
          <Tab label="Flagged Messages" />
          <Tab label="Users" />
          <Tab label="Analytics" />
          <Tab label="Logs" />
        </Tabs>
      </Paper>

      {tabValue === 0 && (
        <Box>
          <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
            <TextField size="small" label="Search" value={filters.q} onChange={(e) => setFilters({ ...filters, q: e.target.value })} />
            <FormControl size="small" sx={{ minWidth: 160 }}>
              <InputLabel>Status</InputLabel>
              <Select value={filters.status} label="Status" onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
                <MenuItem value="all">All</MenuItem>
                <MenuItem value="reviewed">Reviewed</MenuItem>
                <MenuItem value="unreviewed">Unreviewed</MenuItem>
              </Select>
            </FormControl>
            <FormControl size="small" sx={{ minWidth: 160 }}>
              <InputLabel>Label</InputLabel>
              <Select value={filters.label} label="Label" onChange={(e) => setFilters({ ...filters, label: e.target.value })}>
                <MenuItem value="all">All</MenuItem>
                <MenuItem value="SAFE">SAFE</MenuItem>
                <MenuItem value="HARASSMENT">HARASSMENT</MenuItem>
                <MenuItem value="HATE_SPEECH">HATE_SPEECH</MenuItem>
                <MenuItem value="PROFANITY">PROFANITY</MenuItem>
                <MenuItem value="THREAT">THREAT</MenuItem>
              </Select>
            </FormControl>
            <Button variant="contained" onClick={applyFilters}>Apply</Button>
          </Box>
          <Paper sx={{ height: 420, width: '100%' }}>
            <DataGrid
              rows={flaggedMessages}
              columns={flaggedMessagesColumns}
              pageSize={10}
              rowsPerPageOptions={[10]}
              disableSelectionOnClick
              getRowId={(row) => row.id || row._id}
            />
          </Paper>
        </Box>
      )}

      {tabValue === 1 && (
        <Paper sx={{ height: 420, width: '100%' }}>
          <DataGrid
            rows={users}
            columns={[
              { field: 'username', headerName: 'Username', width: 180 },
              { field: 'email', headerName: 'Email', width: 220 },
              { field: 'role', headerName: 'Role', width: 100 },
              { field: 'warningCount', headerName: 'Warnings', width: 110 },
              { field: 'isMuted', headerName: 'Muted', width: 100, renderCell: (p) => (p.value ? 'Yes' : 'No') },
            ]}
            pageSize={10}
            rowsPerPageOptions={[10]}
            disableSelectionOnClick
            getRowId={(row) => row._id || row.id}
          />
        </Paper>
      )}

      {tabValue === 2 && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>Flagged Summary</Typography>
              <Typography>Daily: {analytics?.daily ?? 0}</Typography>
              <Typography>Weekly: {analytics?.weekly ?? 0}</Typography>
              <Typography>Monthly: {analytics?.monthly ?? 0}</Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>Top Abusive Words</Typography>
              {analytics?.commonWords?.map((w, i) => (
                <Box key={i} display="flex" justifyContent="space-between">
                  <Typography>{w.word}</Typography>
                  <Chip label={w.count} size="small" />
                </Box>
              ))}
            </Paper>
          </Grid>
          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>Most Flagged Users</Typography>
              {analytics?.topFlaggedUsers?.map((u, i) => (
                <Box key={i} display="flex" justifyContent="space-between">
                  <Typography>{u.username}</Typography>
                  <Chip label={u.count} size="small" color="warning" />
                </Box>
              ))}
            </Paper>
          </Grid>
        </Grid>
      )}

      {tabValue === 3 && (
        <Paper sx={{ p: 2 }}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
            <Typography variant="h6">Admin Logs</Typography>
            <Button onClick={async () => {
              const blob = await adminService.exportLogsCsv();
              const url = window.URL.createObjectURL(new Blob([blob]));
              const link = document.createElement('a');
              link.href = url;
              link.setAttribute('download', 'admin_logs.csv');
              document.body.appendChild(link);
              link.click();
              link.parentNode.removeChild(link);
            }}>Export CSV</Button>
          </Box>
          {logs.map((l, idx) => (
            <Box key={idx} display="flex" justifyContent="space-between" sx={{ py: 1, borderBottom: '1px solid #eee' }}>
              <Typography variant="body2">{new Date(l.timestamp).toLocaleString()}</Typography>
              <Typography variant="body2">{l.admin}</Typography>
              <Typography variant="body2">{l.action}</Typography>
              <Typography variant="body2">{l.targetUser}</Typography>
              <Typography variant="body2">{l.reason}</Typography>
            </Box>
          ))}
        </Paper>
      )}

      <Dialog
        open={reviewDialog.open}
        onClose={() => setReviewDialog({ open: false, message: null })}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Review Flagged Message</DialogTitle>
        <DialogContent>
          {reviewDialog.message && (
            <Box>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                From: {reviewDialog.message.sender}
              </Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Time: {new Date(reviewDialog.message.timestamp).toLocaleString()}
              </Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                AI Label: {reviewDialog.message.label} ({(reviewDialog.message.confidence * 100).toFixed(1)}%)
              </Typography>
              <Paper sx={{ p: 2, mt: 2, backgroundColor: 'grey.50' }}>
                <Typography variant="body1">{reviewDialog.message.content}</Typography>
              </Paper>
              <FormControl fullWidth sx={{ mt: 2 }}>
                <InputLabel>Action</InputLabel>
                <Select value={reviewAction} onChange={(e) => setReviewAction(e.target.value)}>
                  <MenuItem value="APPROVED">Approve</MenuItem>
                  <MenuItem value="REJECTED">Reject</MenuItem>
                </Select>
              </FormControl>
              <TextField fullWidth multiline rows={3} label="Notes (Optional)" value={reviewNotes} onChange={(e) => setReviewNotes(e.target.value)} sx={{ mt: 2 }} />
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReviewDialog({ open: false, message: null })}>Cancel</Button>
          <Button onClick={handleReviewMessage} variant="contained">Submit Review</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default AdminDashboard;


