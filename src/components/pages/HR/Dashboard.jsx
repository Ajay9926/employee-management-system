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
    Stack,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    MenuItem,
    FormControl,
    InputLabel,
    Select,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    IconButton,
} from '@mui/material';
import {
    Groups,
    SupervisorAccount,
    AdminPanelSettings,
    PendingActions,
    People,
    TimeToLeave,
    TrendingUp,
    EventAvailable,
    Schedule,
    Login as LoginIcon,
    Logout as LogoutIcon,
    CheckCircle,
    Cancel,
    Visibility,
    ArrowBack,
    ArrowForward,
    Paid,
    AttachMoney,
    Description,
    AccessTime,
    PersonAdd,
    Assignment,
    Work,
    Assessment,
    Settings,
    BarChart,
    Description as DescriptionIcon,
    HistoryToggleOff,
    CalendarMonth,
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import HRHeader from '@/components/Layout/HRHeader';
import { getCurrentUser } from '@/utils/auth';
import { getAllEmployees } from '@/utils/leave';
import {
    getTodayAttendance,
    markAttendance,
    getAttendanceStats,
    getTodayDate,
    getCurrentTime,
    getMonthlyAttendance,
    ATTENDANCE_STATUS
} from '@/utils/attendance';
import {
    getPendingLeavesForHR,
    updateLeaveStatus,
    applyForLeave,
    getLeaveStats,
    getEmployeeLeaves,
    LEAVE_TYPES,
    LEAVE_STATUS,
    getLeaveTypeLabel,
    getLeaveStatusLabel,
    getEmployeeById,
    getLeaveStatusColor,
} from '@/utils/leave';

export default function HRDashboard() {
    const router = useRouter();
    const [user, setUser] = useState(null);
    const [roleStats, setRoleStats] = useState({
        total: 0,
        admin: 0,
        hr: 0,
        employees: 0,
        teamLeads: 0,
        pendingLeaves: 0,
    });
    const [pendingLeaves, setPendingLeaves] = useState([]);
    const [loading, setLoading] = useState(true);

    const [todayAttendance, setTodayAttendance] = useState(null);
    const [attendanceStats, setAttendanceStats] = useState(null);
    const [leaveStats, setLeaveStats] = useState({
        available: 0,
        totalUsed: 0,
        pending: 0,
        approved: 0
    });
    const [personalLeaves, setPersonalLeaves] = useState([]);
    const [monthlyAttendance, setMonthlyAttendance] = useState([]);
    const [currentMonth, setCurrentMonth] = useState(new Date().getMonth() + 1);
    const [currentYear, setCurrentYear] = useState(new Date().getFullYear());

    const [leaveDialogOpen, setLeaveDialogOpen] = useState(false);
    const [leaveForm, setLeaveForm] = useState({
        type: LEAVE_TYPES.CASUAL,
        startDate: new Date(),
        endDate: new Date(),
        reason: '',
    });
    const [leaveSuccess, setLeaveSuccess] = useState(false);

    const [selectedLeave, setSelectedLeave] = useState(null);
    const [approveDialogOpen, setApproveDialogOpen] = useState(false);
    const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
    const [remarks, setRemarks] = useState('');

    useEffect(() => {
        const currentUser = getCurrentUser();
        if (!currentUser || currentUser.role !== 'hr') {
            router.push('/login');
        } else {
            setUser(currentUser);
            loadDashboardData(currentUser);
        }
    }, [router]);

    const loadDashboardData = (currentUser) => {
        try {
            setLoading(true);

            const allEmployees = getAllEmployees();

            const totalStaff = allEmployees.length - allEmployees.filter(u => u.role === 'owner').length;

            const stats = {
                total: totalStaff, 
                admin: allEmployees.filter(u => u.role === 'owner').length,
                hr: allEmployees.filter(u => u.role === 'hr').length,
                teamLeads: allEmployees.filter(u => u.subRole === 'Team Lead').length,
                employees: allEmployees.filter(u => u.role === 'employee').length,
            };

            const hrPendingLeaves = getPendingLeavesForHR();

            setRoleStats({
                ...stats,
                pendingLeaves: hrPendingLeaves.length,
            });

            setPendingLeaves(hrPendingLeaves.slice(0, 5));

            loadPersonalData(currentUser);

            setLoading(false);
        } catch (error) {
            console.error('Error loading dashboard data:', error);
            setLoading(false);
        }
    };

    const loadPersonalData = (currentUser) => {
        const todayAtt = getTodayAttendance(currentUser.id);
        setTodayAttendance(todayAtt);

        const attStats = getAttendanceStats(currentUser.id);
        setAttendanceStats(attStats);

        const lStats = getLeaveStats(currentUser.id);
        setLeaveStats(lStats);

        const empLeaves = getEmployeeLeaves(currentUser.id);
        setPersonalLeaves(empLeaves.slice(0, 5));

        const monthlyAtt = getMonthlyAttendance(currentUser.id, currentYear, currentMonth);
        setMonthlyAttendance(monthlyAtt);
    };

    const handleMarkAttendance = (status) => {
        if (!user) return;

        const currentTime = getCurrentTime();
        let inTimeToSave = null;
        let outTimeToSave = null;

        if (status === ATTENDANCE_STATUS.PRESENT) {
            if (!todayAttendance || !todayAttendance.inTime) {
                inTimeToSave = currentTime;
            } else if (todayAttendance.inTime && !todayAttendance.outTime) {
                outTimeToSave = currentTime;
            }
        }

        const success = markAttendance(
            user.id,
            status,
            inTimeToSave,
            outTimeToSave
        );

        if (success) {
            loadPersonalData(user);
        }
    };

    const handleApplyLeave = () => {
        if (!user) return;

        const leaveData = {
            ...leaveForm,
            startDate: leaveForm.startDate.toISOString().split('T')[0],
            endDate: leaveForm.endDate.toISOString().split('T')[0],
            reason: leaveForm.reason,
        };

        const result = applyForLeave(user.id, leaveData, user);

        if (result.success) {
            setLeaveSuccess(true);
            setLeaveDialogOpen(false);
            setLeaveForm({
                type: LEAVE_TYPES.CASUAL,
                startDate: new Date(),
                endDate: new Date(),
                reason: '',
            });
            loadPersonalData(user);
            loadDashboardData(user);

            setTimeout(() => {
                setLeaveSuccess(false);
            }, 3000);
        }
    };

    const handleApproveLeave = () => {
        if (!selectedLeave || !user) return;

        const result = updateLeaveStatus(
            user.id,
            selectedLeave.id,
            LEAVE_STATUS.HR_APPROVED,
            remarks,
            user
        );

        if (result.success) {
            setApproveDialogOpen(false);
            setSelectedLeave(null);
            setRemarks('');
            loadDashboardData(user);
        }
    };

    const handleRejectLeave = () => {
        if (!selectedLeave || !user) return;

        const result = updateLeaveStatus(
            user.id,
            selectedLeave.id,
            LEAVE_STATUS.HR_REJECTED,
            remarks,
            user
        );

        if (result.success) {
            setRejectDialogOpen(false);
            setSelectedLeave(null);
            setRemarks('');
            loadDashboardData(user);
        }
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

    const handleMonthChange = (direction) => {
        if (direction === 'prev') {
            if (currentMonth === 1) {
                setCurrentMonth(12);
                setCurrentYear(currentYear - 1);
            } else {
                setCurrentMonth(currentMonth - 1);
            }
        } else {
            if (currentMonth === 12) {
                setCurrentMonth(1);
                setCurrentYear(currentYear + 1);
            } else {
                setCurrentMonth(currentMonth + 1);
            }
        }
    };

    useEffect(() => {
        if (user) {
            const monthlyAtt = getMonthlyAttendance(user.id, currentYear, currentMonth);
            setMonthlyAttendance(monthlyAtt);
        }
    }, [currentMonth, currentYear, user]);

    if (!user) return null;

    const isCheckedIn = todayAttendance && todayAttendance.inTime;
    const isCheckedOut = todayAttendance && todayAttendance.outTime;

    const monthNames = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];

    const getDayName = (dateStr) => {
        try {
            const date = new Date(dateStr);
            return date.toLocaleDateString('en-US', { weekday: 'short' });
        } catch (error) {
            return '-';
        }
    };

    const quickActions = [
        {
            label: 'Add Employee',
            icon: <PersonAdd />,
            color: '#1976d2',
            description: 'Add new employee to system',
            onClick: () => router.push('/hr/add-employee')
        },
        {
            label: 'View Employees',
            icon: <People />,
            color: '#2e7d32',
            description: 'View all employees list',
            onClick: () => router.push('/hr/view-employees')
        },
        {
            label: 'Manage Leaves',
            icon: <TimeToLeave />,
            color: '#ed6c02',
            description: 'Approve/reject leave requests',
            onClick: () => router.push('/hr/manage-leave')
        },
    ];

    const hrPersonalStats = [
        {
            title: 'Attendance %',
            value: attendanceStats ? `${attendanceStats.attendancePercentage || 0}%` : '0%',
            icon: <TrendingUp />,
            color: '#1976d2',
            description: 'This month'
        },
        {
            title: 'Leave Balance',
            value: leaveStats.available.toString(),
            icon: <EventAvailable />,
            color: '#2e7d32',
            description: 'Days available'
        },
        {
            title: 'Used Leaves',
            value: leaveStats.totalUsed.toString(),
            icon: <TimeToLeave />,
            color: '#ed6c02',
            description: 'This year (Admin approved only)'
        },
        {
            title: 'Pending Requests',
            value: leaveStats.pending.toString(),
            icon: <Schedule />,
            color: '#9c27b0',
            description: 'Your leaves pending with Admin'
        },
    ];

    const stats = [
        {
            title: 'Total Staff',
            value: roleStats.total.toString(),
            icon: <Groups />,
            color: '#1976d2',
            description: 'All staff (excluding admin)'
        },
        {
            title: 'Employees',
            value: roleStats.employees.toString(),
            icon: <People />,
            color: '#2e7d32',
            description: 'Regular employees'
        },
        {
            title: 'Admin',
            value: roleStats.admin.toString(),
            icon: <AdminPanelSettings />,
            color: '#9c27b0',
            description: 'System administrators'
        },
        {
            title: 'Team Leads',
            value: roleStats.teamLeads.toString(),
            icon: <SupervisorAccount />,
            color: '#1976d2',
            description: 'Team Leaders',
        },
        {
            title: 'HR Staff',
            value: roleStats.hr.toString(),
            icon: <SupervisorAccount />,
            color: '#2e7d32',
            description: 'Human Resources'
        },
        {
            title: 'Pending Leaves',
            value: roleStats.pendingLeaves.toString(),
            icon: <PendingActions />,
            color: '#9c27b0',
            description: 'Employee leaves for review',
            badge: true,
            onClick: () => router.push('/hr/manage-leave')
        }
    ];

    return (
        <LocalizationProvider dateAdapter={AdapterDateFns}>
            <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
                <HRHeader
                    title="HR Dashboard"
                    subtitle="Human Resources Management"
                    showBackButton={false}
                    showAddButton={true}
                />

                <Container maxWidth="lg" sx={{ py: 4 }}>
                    <Typography variant="h4" sx={{ mb: 4, color: 'text.primary' }}>
                        Hello, {user.name.split(' ')[0]}! 👋
                    </Typography>

                    {loading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                            <Typography>Loading dashboard data...</Typography>
                        </Box>
                    ) : (
                        <>
                            {/* Success Messages */}
                            {leaveSuccess && (
                                <Alert severity="success" sx={{ mb: 3 }}>
                                    Your leave application has been submitted successfully! Waiting for Admin approval.
                                </Alert>
                            )}

                            {/* SECTION 1: HR Personal Attendance */}
                            <Paper sx={{ p: 3, mb: 4, bgcolor: 'primary.50' }}>
                                <Typography variant="h6" sx={{ mb: 3, color: 'primary.main' }}>
                                    📅 Your Today's Attendance - {getTodayDate()}
                                </Typography>

                                <Grid container spacing={3} alignItems="center">
                                    <Grid item xs={12} md={6}>
                                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                <LoginIcon color="primary" />
                                                <Box>
                                                    <Typography variant="body2" color="text.secondary">
                                                        Check-in Time
                                                    </Typography>
                                                    <Typography variant="h6">
                                                        {todayAttendance?.inTime || 'Not checked in yet'}
                                                    </Typography>
                                                </Box>
                                            </Box>

                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                <LogoutIcon color="primary" />
                                                <Box>
                                                    <Typography variant="body2" color="text.secondary">
                                                        Check-out Time
                                                    </Typography>
                                                    <Typography variant="h6">
                                                        {todayAttendance?.outTime || 'Not checked out yet'}
                                                    </Typography>
                                                </Box>
                                            </Box>
                                        </Box>
                                    </Grid>

                                    <Grid item xs={12} md={6}>
                                        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                                            {!isCheckedIn ? (
                                                <Button
                                                    variant="contained"
                                                    size="large"
                                                    startIcon={<LoginIcon />}
                                                    onClick={() => handleMarkAttendance(ATTENDANCE_STATUS.PRESENT)}
                                                    sx={{ bgcolor: 'success.main' }}
                                                >
                                                    Check In Now
                                                </Button>
                                            ) : !isCheckedOut ? (
                                                <Button
                                                    variant="contained"
                                                    size="large"
                                                    startIcon={<LogoutIcon />}
                                                    onClick={() => handleMarkAttendance(ATTENDANCE_STATUS.PRESENT)}
                                                    sx={{ bgcolor: 'error.main' }}
                                                >
                                                    Check Out Now
                                                </Button>
                                            ) : (
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                    <CheckCircle color="success" />
                                                    <Typography>Attendance completed for today</Typography>
                                                </Box>
                                            )}

                                            <Box sx={{ display: 'flex', gap: 2 }}>
                                                <Button
                                                    variant="outlined"
                                                    size="large"
                                                    startIcon={<TimeToLeave />}
                                                    onClick={() => setLeaveDialogOpen(true)}
                                                >
                                                    Apply Leave
                                                </Button>

                                                {/* ✅ YEH ADD KARNA HAI */}
                                                <Button
                                                    variant="contained"
                                                    size="large"
                                                    startIcon={<CalendarMonth />}
                                                    onClick={() => router.push('/hr/view-calendar')}
                                                    sx={{
                                                        bgcolor: 'warning.main',
                                                        '&:hover': { bgcolor: 'warning.dark' }
                                                    }}
                                                >
                                                    View Calendar
                                                </Button>
                                            </Box>
                                        </Box>
                                    </Grid>
                                </Grid>

                                {todayAttendance?.status === ATTENDANCE_STATUS.LEAVE && (
                                    <Alert severity="info" sx={{ mt: 2 }}>
                                        You are on leave today.
                                    </Alert>
                                )}
                            </Paper>

                            {/* SECTION 2: HR Personal Stats */}
                            <Grid container spacing={3} sx={{ mb: 4 }}>
                                {hrPersonalStats.map((stat, index) => (
                                    <Grid item xs={12} sm={6} md={3} key={index}>
                                        <Card sx={{
                                            height: '100%',
                                            borderLeft: `4px solid ${stat.color}`,
                                            transition: 'transform 0.2s',
                                            '&:hover': { transform: 'translateY(-4px)' }
                                        }}>
                                            <CardContent>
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
                                                <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
                                                    {stat.value}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary">
                                                    {stat.description}
                                                </Typography>
                                            </CardContent>
                                        </Card>
                                    </Grid>
                                ))}
                            </Grid>

                            {/* SECTION 3: HR Management Stats */}
                            <Grid container spacing={3} sx={{ mb: 4 }}>
                                {stats.map((stat, index) => (
                                    <Grid item xs={12} sm={6} md={4} key={index}>
                                        <Card
                                            sx={{
                                                height: '100%',
                                                borderLeft: `4px solid ${stat.color}`,
                                                transition: 'transform 0.2s',
                                                '&:hover': {
                                                    transform: 'translateY(-4px)',
                                                    cursor: stat.onClick ? 'pointer' : 'default',
                                                    boxShadow: stat.onClick ? 3 : 1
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
                                                        <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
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
                                                            <PendingActions color="action" />
                                                        </Badge>
                                                    )}
                                                </Box>
                                            </CardContent>
                                        </Card>
                                    </Grid>
                                ))}
                            </Grid>

                            {/* SECTION 4: 50-50 Grid for Pending Leaves and Personal Leaves */}
                            <Grid container spacing={3}>
                                {/* Left Column - Pending Leaves */}
                                <Grid item xs={12} md={6}>
                                    <Paper sx={{ p: 3, height: '100%' }}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                                            <Box>
                                                <Typography variant="h6">
                                                    Pending Leave Requests
                                                </Typography>
                                                <Typography variant="body2" color="text.secondary">
                                                    Employee leave applications requiring your attention
                                                </Typography>
                                            </Box>
                                            <Button
                                                variant="outlined"
                                                size="small"
                                                endIcon={<ArrowForward />}
                                                onClick={() => router.push('/hr/manage-leave')}
                                                disabled={pendingLeaves.length === 0}
                                            >
                                                View All
                                            </Button>
                                        </Box>

                                        {pendingLeaves.length === 0 ? (
                                            <Alert severity="info" sx={{ mt: 2 }}>
                                                No pending leave requests from employees.
                                            </Alert>
                                        ) : (
                                            <Stack spacing={2}>
                                                {pendingLeaves.map((leave) => (
                                                    <Card
                                                        key={leave.id}
                                                        variant="outlined"
                                                        sx={{
                                                            '&:hover': {
                                                                boxShadow: 2,
                                                                cursor: 'pointer',
                                                                borderColor: 'primary.main'
                                                            }
                                                        }}
                                                        onClick={() => {
                                                            setSelectedLeave(leave);
                                                            setApproveDialogOpen(true);
                                                        }}
                                                    >
                                                        <CardContent sx={{ py: 2 }}>
                                                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                                    <Avatar sx={{ bgcolor: 'warning.light', width: 40, height: 40 }}>
                                                                        {getEmployeeName(leave.employeeId).charAt(0)}
                                                                    </Avatar>
                                                                    <Box>
                                                                        <Typography variant="subtitle2" fontWeight={600}>
                                                                            {getEmployeeName(leave.employeeId)}
                                                                        </Typography>
                                                                        <Typography variant="caption" color="text.secondary">
                                                                            {getEmployeeDepartment(leave.employeeId)}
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

                                                            <Box sx={{ mt: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                                <Box>
                                                                    <Typography variant="body2" color="text.secondary">
                                                                        {formatDate(leave.startDate)} - {formatDate(leave.endDate)}
                                                                    </Typography>
                                                                    <Typography variant="caption" color="text.secondary">
                                                                        Duration: {leave.days || '1'} day(s)
                                                                    </Typography>
                                                                </Box>
                                                                <IconButton
                                                                    size="small"
                                                                    color="primary"
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        setSelectedLeave(leave);
                                                                        setApproveDialogOpen(true);
                                                                    }}
                                                                >
                                                                    <Visibility fontSize="small" />
                                                                </IconButton>
                                                            </Box>

                                                            <Typography
                                                                variant="body2"
                                                                sx={{
                                                                    mt: 1,
                                                                    fontSize: '0.875rem',
                                                                    color: 'text.secondary',
                                                                    overflow: 'hidden',
                                                                    textOverflow: 'ellipsis',
                                                                    display: '-webkit-box',
                                                                    WebkitLineClamp: 1,
                                                                    WebkitBoxOrient: 'vertical'
                                                                }}
                                                            >
                                                                📝 {leave.reason || 'No reason provided'}
                                                            </Typography>
                                                        </CardContent>
                                                    </Card>
                                                ))}
                                            </Stack>
                                        )}
                                    </Paper>
                                </Grid>

                                {/* Right Column - Personal Leaves */}
                                <Grid item xs={12} md={6}>
                                    <Paper sx={{ p: 3, height: '100%' }}>
                                        <Typography variant="h6" sx={{ mb: 3 }}>
                                            Your Leave Applications
                                        </Typography>

                                        {personalLeaves.length > 0 ? (
                                            <Stack spacing={2}>
                                                {personalLeaves.slice(0, 5).map((leave) => (
                                                    <Card key={leave.id} variant="outlined">
                                                        <CardContent sx={{ py: 2 }}>
                                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                                <Box>
                                                                    <Typography variant="subtitle2" fontWeight={600}>
                                                                        {getLeaveTypeLabel(leave.type)}
                                                                    </Typography>
                                                                    <Typography variant="caption" color="text.secondary">
                                                                        {formatDate(leave.startDate)} - {formatDate(leave.endDate)}
                                                                    </Typography>
                                                                </Box>
                                                                <Chip
                                                                    label={getLeaveStatusLabel(leave)}
                                                                    size="small"
                                                                    color={getLeaveStatusColor(leave.status)}
                                                                />
                                                            </Box>
                                                            {leave.reason && (
                                                                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                                                                    {leave.reason.substring(0, 60)}...
                                                                </Typography>
                                                            )}
                                                        </CardContent>
                                                    </Card>
                                                ))}
                                            </Stack>
                                        ) : (
                                            <Alert severity="info" sx={{ mt: 2 }}>
                                                No leave applications yet
                                            </Alert>
                                        )}

                                        <Button
                                            fullWidth
                                            variant="outlined"
                                            startIcon={<TimeToLeave />}
                                            sx={{ mt: 3 }}
                                            onClick={() => setLeaveDialogOpen(true)}
                                        >
                                            Apply for New Leave
                                        </Button>
                                    </Paper>
                                </Grid>
                            </Grid>

                            {/* SECTION 5: 50-50 Grid for Monthly Attendance and Quick Actions */}
                            <Grid container spacing={3} sx={{ mt: 4 }}>
                                {/* Left Column - Monthly Attendance */}
                                <Grid item xs={12} md={6}>
                                    <Paper sx={{ p: 3, height: '100%' }}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                                            <Typography variant="h6">
                                                📊 Your Monthly Attendance - {monthNames[currentMonth - 1]} {currentYear}
                                            </Typography>
                                            <Box sx={{ display: 'flex', gap: 1 }}>
                                                <IconButton size="small" onClick={() => handleMonthChange('prev')}>
                                                    <ArrowBack />
                                                </IconButton>
                                                <IconButton size="small" onClick={() => handleMonthChange('next')}>
                                                    <ArrowForward />
                                                </IconButton>
                                            </Box>
                                        </Box>

                                        {monthlyAttendance.length > 0 ? (
                                            <TableContainer sx={{ maxHeight: 400 }}>
                                                <Table size="small" stickyHeader>
                                                    <TableHead>
                                                        <TableRow>
                                                            <TableCell><strong>Date</strong></TableCell>
                                                            <TableCell><strong>Day</strong></TableCell>
                                                            <TableCell><strong>Status</strong></TableCell>
                                                            <TableCell><strong>In Time</strong></TableCell>
                                                            <TableCell><strong>Out Time</strong></TableCell>
                                                            <TableCell><strong>Working Hours</strong></TableCell>
                                                        </TableRow>
                                                    </TableHead>
                                                    <TableBody>
                                                        {monthlyAttendance.map((day, index) => (
                                                            <TableRow key={index} hover>
                                                                <TableCell>{day.date}</TableCell>
                                                                <TableCell>{getDayName(day.date)}</TableCell>
                                                                <TableCell>
                                                                    <Chip
                                                                        label={day.status ? day.status.charAt(0).toUpperCase() + day.status.slice(1) : 'Not Marked'}
                                                                        size="small"
                                                                        color={
                                                                            day.status?.toLowerCase() === 'present' ? 'success' :
                                                                                day.status?.toLowerCase() === 'absent' ? 'error' :
                                                                                    day.status?.toLowerCase() === 'leave' ? 'warning' : 'default'
                                                                        }
                                                                    />
                                                                </TableCell>
                                                                <TableCell>{day.inTime || '-'}</TableCell>
                                                                <TableCell>{day.outTime || '-'}</TableCell>
                                                                <TableCell>{day.workingHours || '-'}</TableCell>
                                                            </TableRow>
                                                        ))}
                                                    </TableBody>
                                                </Table>
                                            </TableContainer>
                                        ) : (
                                            <Alert severity="info" sx={{ mt: 2 }}>
                                                No attendance data available for this month.
                                            </Alert>
                                        )}
                                    </Paper>
                                </Grid>

                                {/* Right Column - Quick Actions */}
                                <Grid item xs={12} md={6}>
                                    <Paper sx={{ p: 3, height: '100%' }}>
                                        <Typography variant="h6" sx={{ mb: 3 }}>
                                            ⚡ Quick Actions
                                        </Typography>

                                        <Grid container spacing={2}>
                                            {quickActions.map((action, index) => (
                                                <Grid item xs={12} sm={6} key={index}>
                                                    <Card
                                                        sx={{
                                                            height: '100%',
                                                            borderLeft: `4px solid ${action.color}`,
                                                            transition: 'transform 0.2s',
                                                            '&:hover': {
                                                                transform: 'translateY(-4px)',
                                                                cursor: 'pointer',
                                                                boxShadow: 3,
                                                                bgcolor: 'action.hover'
                                                            }
                                                        }}
                                                        onClick={action.onClick}
                                                    >
                                                        <CardContent sx={{ p: 2 }}>
                                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                                                                <Box sx={{
                                                                    color: action.color,
                                                                    display: 'flex',
                                                                    bgcolor: `${action.color}15`,
                                                                    p: 1,
                                                                    borderRadius: 1
                                                                }}>
                                                                    {action.icon}
                                                                </Box>
                                                                <Typography variant="subtitle1" fontWeight={600}>
                                                                    {action.label}
                                                                </Typography>
                                                            </Box>
                                                            <Typography variant="body2" color="text.secondary">
                                                                {action.description}
                                                            </Typography>
                                                        </CardContent>
                                                    </Card>
                                                </Grid>
                                            ))}
                                        </Grid>
                                    </Paper>
                                </Grid>
                            </Grid>
                        </>
                    )}
                </Container>

                {/* Leave Application Dialog */}
                <Dialog open={leaveDialogOpen} onClose={() => setLeaveDialogOpen(false)} maxWidth="sm" fullWidth>
                    <DialogTitle>Apply for Leave (HR)</DialogTitle>
                    <DialogContent>
                        <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 3 }}>
                            <FormControl fullWidth>
                                <InputLabel>Leave Type</InputLabel>
                                <Select
                                    value={leaveForm.type}
                                    onChange={(e) => setLeaveForm({ ...leaveForm, type: e.target.value })}
                                    label="Leave Type"
                                >
                                    <MenuItem value={LEAVE_TYPES.CASUAL}>Casual Leave</MenuItem>
                                    <MenuItem value={LEAVE_TYPES.SICK}>Sick Leave</MenuItem>
                                    <MenuItem value={LEAVE_TYPES.EMERGENCY}>Emergency Leave</MenuItem>
                                    <MenuItem value={LEAVE_TYPES.ANNUAL}>Annual Leave</MenuItem>
                                </Select>
                            </FormControl>

                            <DatePicker
                                label="Leave Date"
                                value={leaveForm.startDate}
                                onChange={(date) => setLeaveForm({ ...leaveForm, startDate: date })}
                                renderInput={(params) => <TextField {...params} fullWidth />}
                            />

                            <TextField
                                label="Reason"
                                multiline
                                rows={4}
                                value={leaveForm.reason}
                                onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })}
                                placeholder="Please provide a reason for your leave..."
                                required
                            />
                        </Box>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setLeaveDialogOpen(false)}>Cancel</Button>
                        <Button
                            variant="contained"
                            onClick={handleApplyLeave}
                            disabled={!leaveForm.reason.trim()}
                        >
                            Apply for Leave
                        </Button>
                    </DialogActions>
                </Dialog>

                {/* Approve Leave Dialog */}
                <Dialog open={approveDialogOpen} onClose={() => setApproveDialogOpen(false)} maxWidth="sm" fullWidth>
                    <DialogTitle>Approve Leave Request</DialogTitle>
                    <DialogContent>
                        {selectedLeave && (
                            <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
                                <Typography>
                                    Approve leave request from{' '}
                                    <strong>{getEmployeeName(selectedLeave.employeeId)}</strong>?
                                </Typography>

                                <Box sx={{ p: 2, border: '1px solid black', borderRadius: 1 }}>
                                    <Typography variant="body2">
                                        <strong>Type:</strong> {getLeaveTypeLabel(selectedLeave.type)}
                                        <br />
                                        <strong>Dates:</strong> {formatDate(selectedLeave.startDate)} to {formatDate(selectedLeave.endDate)}
                                        <br />
                                        <strong>Duration:</strong> {selectedLeave.days || '1'} day(s)
                                        <br />
                                        <strong>Reason:</strong> {selectedLeave.reason || 'Not specified'}
                                    </Typography>
                                </Box>

                                <TextField
                                    label="Remarks (Optional)"
                                    multiline
                                    rows={2}
                                    value={remarks}
                                    onChange={(e) => setRemarks(e.target.value)}
                                    placeholder="Add any comments..."
                                    fullWidth
                                />

                                <Alert severity="info">
                                    {selectedLeave.employeeId === user?.id
                                        ? "Your leave will be sent to Admin for final approval."
                                        : "This leave will be sent to Team Lead for further approval."}
                                </Alert>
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
                            {selectedLeave?.employeeId === user?.id
                                ? "Approve & Send to Admin"
                                : "Approve & Send to Team Lead"}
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
                                    Reject leave request from{' '}
                                    <strong>{getEmployeeName(selectedLeave.employeeId)}</strong>?
                                </Typography>

                                <TextField
                                    label="Reason for rejection *"
                                    multiline
                                    rows={3}
                                    value={remarks}
                                    onChange={(e) => setRemarks(e.target.value)}
                                    placeholder="Please provide a reason for rejection..."
                                    required
                                    fullWidth
                                />

                                <Alert severity="warning">
                                    This action cannot be undone. The employee will be notified directly.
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
                            disabled={!remarks.trim()}
                        >
                            Reject Leave
                        </Button>
                    </DialogActions>
                </Dialog>
            </Box>
        </LocalizationProvider>
    );
}