'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Container,
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Button,
  Chip,
  Avatar,
  Badge,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  CircularProgress,
  Snackbar,
} from '@mui/material';
import {
  Groups,
  People,
  PendingActions,
  Paid,
  SupervisorAccount,
  Notifications,
  CheckCircle,
  Cancel,
  AdminPanelSettings,
  CalendarMonth,
} from '@mui/icons-material';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import AdminHeader from '@/components/Layout/AdminHeader';
import { getCurrentUser } from '@/utils/auth';
import {
  getPendingLeavesForAdmin,
  updateLeaveStatus,
  LEAVE_STATUS,
  getLeaveTypeLabel,
  getLeaveStatusLabel,
  getEmployeeById,
  getAllEmployees,
} from '@/utils/leave';

export default function AdminDashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [roleStats, setRoleStats] = useState({
    total: 0,
    admin: 0,
    hr: 0,
    employees: 0,
    teamLeads: 0,
    pendingLeaves: 0,
    totalSalary: 0,
  });
  const [pendingLeaves, setPendingLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success'
  });

  const [approveDialogOpen, setApproveDialogOpen] = useState(false);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== 'owner') {
      router.push('/login');
    } else {
      setUser(currentUser);
      loadDashboardData();
    }
  }, [router]);

  const loadDashboardData = () => {
    try {
      setLoading(true);

      const allEmployees = getAllEmployees();

      const roleCounts = {
        admin: allEmployees.filter(u => u.role === 'owner').length,
        hr: allEmployees.filter(u => u.role === 'hr').length,
        teamLeads: allEmployees.filter(u => u.subRole === 'Team Lead').length,
        employees: allEmployees.filter(u => u.role === 'employee').length,
      };

      const totalStaff = allEmployees.length - roleCounts.admin;

      const adminPendingLeaves = getPendingLeavesForAdmin();

      const totalSalary = calculateMonthlySalary(allEmployees);

      setRoleStats({
        total: totalStaff,
        admin: roleCounts.admin,
        hr: roleCounts.hr,
        employees: roleCounts.employees,
        teamLeads: roleCounts.teamLeads,
        pendingLeaves: adminPendingLeaves.length,
        totalSalary: totalSalary,
      });

      setPendingLeaves(adminPendingLeaves.slice(0, 6));

      setLoading(false);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      setLoading(false);
      showSnackbar('Error loading dashboard data', 'error');
    }
  };

  const calculateMonthlySalary = (employees) => {
    let totalSalary = 0;

    employees.forEach(emp => {
      let salary = 0;

      if (emp.role === 'owner') {
        salary = 80000;
      } else if (emp.role === 'hr') {
        salary = 60000;
      } else if (emp.subRole === 'Team Lead') {
        salary = 50000;
      } else if (emp.role === 'employee') {
        salary = 35000;
      }

      totalSalary += salary;
    });

    return totalSalary;
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getEmployeeName = (employeeId) => {
    const employee = getEmployeeById(employeeId);
    return employee ? employee.name : 'Unknown Employee';
  };

  const getEmployeeDepartment = (employeeId) => {
    const employee = getEmployeeById(employeeId);
    return employee ? employee.department : 'Unknown';
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    } catch (error) {
      return dateString;
    }
  };

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({
      open: true,
      message,
      severity
    });
  };

  const handleApproveLeave = () => {
    if (!selectedLeave || !user) return;

    console.log('Approving leave:', selectedLeave);

    if (selectedLeave.isHRLeave) {
      console.log('Processing HR leave:', selectedLeave);
    }

    const result = updateLeaveStatus(
      user.id,
      selectedLeave.id,
      LEAVE_STATUS.ADMIN_APPROVED,
      'Approved by Admin'
    );

    if (result.success) {
      showSnackbar('Leave approved successfully!', 'success');
      setApproveDialogOpen(false);
      setSelectedLeave(null);
      loadDashboardData();
    } else {
      showSnackbar(result.message || 'Failed to approve leave', 'error');
      console.error('Approval error:', result.message);
    }
  };

  const handleRejectLeave = () => {
    if (!selectedLeave || !user) return;

    const result = updateLeaveStatus(
      user.id,
      selectedLeave.id,
      LEAVE_STATUS.ADMIN_REJECTED,
      rejectReason
    );

    if (result.success) {
      showSnackbar('Leave rejected successfully!', 'success');
      setRejectDialogOpen(false);
      setSelectedLeave(null);
      setRejectReason('');
      loadDashboardData();
    } else {
      showSnackbar(result.message || 'Failed to reject leave', 'error');
    }
  };

  const handleRefresh = () => {
    setLoading(true);
    setTimeout(() => {
      loadDashboardData();
    }, 500);
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const adminStats = [
    {
      title: 'Total Staff',
      value: roleStats.total.toString(),
      icon: <Groups />,
      color: '#1976d2',
      description: 'All staff (excluding admin)',
    },
    {
      title: 'Employees',
      value: roleStats.employees.toString(),
      icon: <People />,
      color: '#2e7d32',
      description: 'Regular employees',
      onClick: () => router.push('/admin/view-employees')
    },
    {
      title: 'Pending Leaves',
      value: roleStats.pendingLeaves.toString(),
      icon: <PendingActions />,
      color: '#ed6c02',
      description: 'Leaves awaiting approval',
      badge: true,
    },
    {
      title: 'HR Staff',
      value: roleStats.hr.toString(),
      icon: <SupervisorAccount />,
      color: '#1565c0',
      description: 'Human Resources team',
    },
    {
      title: 'Team Leads',
      value: roleStats.teamLeads.toString(),
      icon: <AdminPanelSettings />,
      color: '#2e7d32',
      description: 'Team Leaders',
    },
  ];

  if (!user) return null;

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>





        {/* Admin Header */}
        <AdminHeader
          title="Admin Dashboard"
          subtitle="System Administration"
          user={user}
          showRefresh={true}
          onRefresh={handleRefresh}
        />

        {/* Snackbar for notifications */}
        <Snackbar
          open={snackbar.open}
          autoHideDuration={3000}
          onClose={handleCloseSnackbar}
          anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        >
          <Alert
            onClose={handleCloseSnackbar}
            severity={snackbar.severity}
            sx={{ width: '100%' }}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>

        {/* Main Content */}
        <Container maxWidth="lg" sx={{ py: 4 }}>
          {/* Welcome Section */}
          <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box>
              <Typography variant="h4" sx={{ color: 'text.primary', fontWeight: 700 }}>
                Welcome back, {user.name.split(' ')[0]}! 👑
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Here's what's happening with your organization today.
              </Typography>
            </Box>
          </Box>

          {loading ? (
            <Box sx={{ textAlign: 'center', py: 8 }}>
              <CircularProgress />
              <Typography variant="body1" sx={{ mt: 2 }}>
                Loading dashboard data...
              </Typography>
            </Box>
          ) : (
            <>
              {/* Stats Grid - 3x2 */}
              <Grid container spacing={3} sx={{ mb: 4 }}>
                {adminStats.map((stat, index) => (
                  <Grid item xs={12} sm={6} md={4} key={index}>
                    <Card
                      sx={{
                        height: '100%',
                        borderLeft: `4px solid ${stat.color}`,
                        transition: 'transform 0.2s',
                        '&:hover': {
                          transform: 'translateY(-4px)',
                          cursor: stat.onClick ? 'pointer' : 'default',
                          boxShadow: stat.onClick ? 3 : 1,
                          bgcolor: stat.onClick ? 'action.hover' : 'background.paper'
                        }
                      }}
                      onClick={stat.onClick}
                    >
                      <CardContent>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <Box sx={{ flex: 1 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                              <Box sx={{
                                color: stat.color,
                                display: 'flex',
                                bgcolor: `${stat.color}15`,
                                p: 1,
                                borderRadius: 1
                              }}>
                                {stat.icon}
                              </Box>
                              <Typography variant="h6" component="div">
                                {stat.title}
                              </Typography>
                            </Box>
                            <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                              {stat.value}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {stat.description}
                            </Typography>
                          </Box>
                          {stat.badge && roleStats.pendingLeaves > 0 && (
                            <Badge
                              badgeContent={roleStats.pendingLeaves}
                              color="error"
                              sx={{
                                mt: -1,
                                mr: -1,
                                '& .MuiBadge-badge': {
                                  fontSize: '0.75rem',
                                  height: '20px',
                                  minWidth: '20px'
                                }
                              }}
                            >
                              <Notifications color="action" />
                            </Badge>
                          )}
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>

              <Paper sx={{ p: 3, mb: 4 }}>
                <Typography variant="h6" sx={{ mb: 3 }}>
                  ⚡ Quick Actions
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6} md={4}>
                    <Card
                      sx={{
                        p: 2,
                        border: '1px solid #e0e0e0',
                        '&:hover': {
                          borderColor: 'primary.main',
                          bgcolor: 'primary.50',
                          cursor: 'pointer'
                        }
                      }}
                      onClick={() => router.push('/admin/view-employees')}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <People color="primary" />
                        <Typography variant="subtitle1" fontWeight={600}>
                          View Employees
                        </Typography>
                      </Box>
                    </Card>
                  </Grid>
                  <Grid item xs={12} sm={6} md={4}>
                    <Card
                      sx={{
                        p: 2,
                        border: '1px solid #e0e0e0',
                        '&:hover': {
                          borderColor: 'success.main',
                          bgcolor: 'success.50',
                          cursor: 'pointer'
                        }
                      }}
                      onClick={() => router.push('/admin/manage-calendar')}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <CalendarMonth color="success" />  {/* Add import */}
                        <Typography variant="subtitle1" fontWeight={600}>
                          Manage Calendar
                        </Typography>
                      </Box>
                    </Card>
                  </Grid>
                </Grid>
              </Paper>

              {/* Pending Leaves Section */}
              <Paper sx={{ p: 3, mb: 4 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      ⏳ Pending Leave Requests ({pendingLeaves.length})
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Leave applications requiring your approval
                    </Typography>
                  </Box>
                </Box>

                {pendingLeaves.length === 0 ? (
                  <Alert severity="success" sx={{ mt: 2 }}>
                    No pending leave requests. All caught up!
                  </Alert>
                ) : (
                  <Grid container spacing={2}>
                    {pendingLeaves.map((leave) => (
                      <Grid item xs={12} md={6} lg={4} key={leave.id}>
                        <Card
                          variant="outlined"
                          sx={{
                            height: '100%',
                            '&:hover': {
                              boxShadow: 2,
                              borderColor: 'primary.main'
                            }
                          }}
                        >
                          <CardContent sx={{ py: 2 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                <Avatar sx={{
                                  bgcolor: leave.isHRLeave ? 'info.main' : 'warning.main',
                                  width: 40, height: 40
                                }}>
                                  {getEmployeeName(leave.employeeId).charAt(0)}
                                </Avatar>
                                <Box>
                                  <Typography variant="subtitle2" fontWeight={600}>
                                    {getEmployeeName(leave.employeeId)}
                                    {leave.isHRLeave && (
                                      <Chip
                                        label="HR"
                                        size="small"
                                        color="info"
                                        sx={{ ml: 1, height: 20, fontSize: '0.65rem' }}
                                      />
                                    )}
                                  </Typography>
                                  <Typography variant="caption" color="text.secondary">
                                    {getEmployeeDepartment(leave.employeeId)} • Applied: {formatDate(leave.appliedDate)}
                                  </Typography>
                                </Box>
                              </Box>
                              <Chip
                                label={getLeaveTypeLabel(leave.type)}
                                color={
                                  leave.type === 'annual' ? 'success' :
                                    leave.type === 'sick' ? 'error' :
                                      leave.type === 'casual' ? 'warning' : 'default'
                                }
                                size="small"
                              />
                            </Box>

                            <Typography
                              variant="body2"
                              sx={{
                                mb: 2,
                                color: 'text.primary',
                                fontStyle: leave.reason ? 'normal' : 'italic'
                              }}
                            >
                              {leave.reason || 'No reason provided'}
                            </Typography>

                            <Box sx={{ mb: 2 }}>
                              <Chip
                                label={getLeaveStatusLabel(leave)}
                                color="info"
                                size="small"
                                variant="outlined"
                                sx={{ mb: 1 }}
                              />
                              {leave.isHRLeave && leave.status === LEAVE_STATUS.HR_APPROVED && (
                                <Typography variant="caption" color="info.main" display="block">
                                  HR's own leave - Requires your final approval
                                </Typography>
                              )}
                            </Box>

                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <Box>
                                <Typography variant="body2" color="text.secondary">
                                  📅 {formatDate(leave.startDate)} - {formatDate(leave.endDate)}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  Duration: {leave.days || '1'} day(s)
                                </Typography>
                              </Box>
                              <Box sx={{ display: 'flex', gap: 1 }}>
                                <Button
                                  variant="contained"
                                  color="success"
                                  size="small"
                                  startIcon={<CheckCircle />}
                                  onClick={() => {
                                    setSelectedLeave(leave);
                                    setApproveDialogOpen(true);
                                  }}
                                >
                                  Approve
                                </Button>
                                <Button
                                  variant="outlined"
                                  color="error"
                                  size="small"
                                  startIcon={<Cancel />}
                                  onClick={() => {
                                    setSelectedLeave(leave);
                                    setRejectDialogOpen(true);
                                  }}
                                >
                                  Reject
                                </Button>
                              </Box>
                            </Box>
                          </CardContent>
                        </Card>
                      </Grid>
                    ))}
                  </Grid>
                )}
              </Paper>
            </>
          )}
        </Container>

        {/* Approve Leave Dialog */}
        <Dialog open={approveDialogOpen} onClose={() => setApproveDialogOpen(false)}>
          <DialogTitle>Approve Leave Request</DialogTitle>
          <DialogContent>
            {selectedLeave && (
              <Box sx={{ pt: 2 }}>
                <Typography>
                  Are you sure you want to approve leave for{' '}
                  <strong>{getEmployeeName(selectedLeave.employeeId)}</strong>?
                </Typography>
                <Box sx={{ mt: 2, p: 2, border: '1px solid black', borderRadius: 1 }}>
                  <Typography variant="body2">
                    <strong>Duration:</strong> {formatDate(selectedLeave.startDate)} to {formatDate(selectedLeave.endDate)}
                    <br />
                    <strong>Type:</strong> {getLeaveTypeLabel(selectedLeave.type)}
                    <br />
                    <strong>Reason:</strong> {selectedLeave.reason || 'Not specified'}
                    <br />
                    <strong>Current Status:</strong> {getLeaveStatusLabel(selectedLeave)}
                    <br />
                    <strong>Is HR Leave:</strong> {selectedLeave.isHRLeave ? 'Yes' : 'No'}
                  </Typography>
                </Box>
                {selectedLeave.isHRLeave && (
                  <Alert severity="info" sx={{ mt: 2 }}>
                    This is HR's own leave application.
                  </Alert>
                )}
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setApproveDialogOpen(false)}>Cancel</Button>
            <Button
              variant="contained"
              color="success"
              onClick={handleApproveLeave}
            >
              Approve Leave
            </Button>
          </DialogActions>
        </Dialog>

        {/* Reject Leave Dialog */}
        <Dialog open={rejectDialogOpen} onClose={() => setRejectDialogOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Reject Leave Request</DialogTitle>
          <DialogContent>
            {selectedLeave && (
              <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Typography>
                  Reject leave request for{' '}
                  <strong>{getEmployeeName(selectedLeave.employeeId)}</strong>?
                </Typography>
                <TextField
                  label="Reason for rejection"
                  multiline
                  rows={3}
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="Please provide a reason for rejection..."
                  required
                  fullWidth
                />
                <Alert severity="warning">
                  This action cannot be undone. The employee will be notified.
                </Alert>
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setRejectDialogOpen(false)}>Cancel</Button>
            <Button
              variant="contained"
              color="error"
              onClick={handleRejectLeave}
              disabled={!rejectReason.trim()}
            >
              Reject Leave
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </LocalizationProvider>
  );
}