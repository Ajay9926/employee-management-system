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
    Avatar,
    Button,
    Chip,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    MenuItem,
    FormControl,
    InputLabel,
    Select,
    Alert,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    IconButton,
    Stack,
    Badge,
    Tooltip,
    CircularProgress,
    DialogContentText,
} from '@mui/material';
import {
    People,
    Logout,
    AccessTime,
    TimeToLeave,
    CalendarToday,
    CalendarMonth,
    CheckCircle,
    Cancel,
    Schedule,
    TrendingUp,
    EventAvailable,
    Login as LoginIcon,
    Logout as LogoutIcon,
    ArrowBack,
    ArrowForward,
    Visibility,
    SupervisorAccount,
    Group,
    PendingActions,
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { getCurrentUser, logoutUser } from '@/utils/auth';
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
    getLeaveStats,
    applyForLeave,
    LEAVE_TYPES,
    LEAVE_STATUS,
    getEmployeeLeaves,
    updateLeaveStatus,
    getLeaveTypeLabel,
    getLeaveStatusLabel,
    getLeaveStatusColor,
    getTeamMembers,
    isTeamLead,
    getPendingLeavesForTeamLead,
    getEmployeeById,
    getTeamLeadName,
} from '@/utils/leave';
import { getUpcomingHolidays, getHolidayBadgeCount } from '@/utils/calendar';

export default function EmployeeDashboard() {
    const router = useRouter();
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isUserTeamLead, setIsUserTeamLead] = useState(false);
    const [attendanceStats, setAttendanceStats] = useState(null);
    const [leaveStats, setLeaveStats] = useState(null);
    const [teamData, setTeamData] = useState(null);
    const [teamMembersList, setTeamMembersList] = useState([]);
    const [leaves, setLeaves] = useState([]);
    const [pendingTeamLeaves, setPendingTeamLeaves] = useState([]);
    const [monthlyAttendance, setMonthlyAttendance] = useState([]);
    const [teamViewTab, setTeamViewTab] = useState(0);

    const [upcomingHolidays, setUpcomingHolidays] = useState([]);
    const [holidayBadgeCount, setHolidayBadgeCount] = useState(0);

    const [todayAttendance, setTodayAttendance] = useState(null);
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

    const [viewLeaveDialog, setViewLeaveDialog] = useState(false);
    const [selectedLeave, setSelectedLeave] = useState(null);
    const [approveDialogOpen, setApproveDialogOpen] = useState(false);
    const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
    const [remarks, setRemarks] = useState('');
    const [actionSuccess, setActionSuccess] = useState('');
    const [actionError, setActionError] = useState('');

    useEffect(() => {
        const currentUser = getCurrentUser();

        if (!currentUser) {
            router.push('/login');
        } else if (currentUser.role !== 'employee') {
            if (currentUser.role === 'owner') {
                router.push('/admin/dashboard');
            } else if (currentUser.role === 'hr') {
                router.push('/hr/dashboard');
            }
        } else {
            setUser(currentUser);
            checkIfTeamLead(currentUser.id);

            const holidays = getUpcomingHolidays(3);
            setUpcomingHolidays(holidays);

            const badgeCount = getHolidayBadgeCount();
            setHolidayBadgeCount(badgeCount);
        }
    }, [router]);

    const checkIfTeamLead = async (employeeId) => {
        const teamLeadStatus = isTeamLead(employeeId);
        setIsUserTeamLead(teamLeadStatus);
        loadDashboardData(employeeId, teamLeadStatus);
    };

    const loadDashboardData = async (employeeId, isTeamLead) => {
        try {
            setLoading(true);

            const todayAtt = getTodayAttendance(employeeId);
            setTodayAttendance(todayAtt);

            const attStats = getAttendanceStats(employeeId);
            setAttendanceStats(attStats);

            const lStats = getLeaveStats(employeeId);
            setLeaveStats(lStats);

            const empLeaves = getEmployeeLeaves(employeeId);
            setLeaves(empLeaves.slice(0, 5));

            const monthlyAtt = getMonthlyAttendance(employeeId, currentYear, currentMonth);
            setMonthlyAttendance(monthlyAtt);

            if (isTeamLead) {
                const teamMembers = getTeamMembers(employeeId);
                const pendingLeaves = getPendingLeavesForTeamLead(employeeId);

                const teamData = {
                    teamMembers: teamMembers.length,
                    teamMembersList: teamMembers,
                    pendingLeaves: pendingLeaves.length,
                    pendingLeavesList: pendingLeaves,
                };

                setTeamData(teamData);
                setTeamMembersList(teamMembers);
                setPendingTeamLeaves(pendingLeaves);
            }

            setLoading(false);
        } catch (error) {
            console.error('Error loading dashboard data:', error);
            setLoading(false);
        }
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
            loadDashboardData(user.id, isUserTeamLead);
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
            loadDashboardData(user.id, isUserTeamLead);

            setTimeout(() => {
                setLeaveSuccess(false);
            }, 3000);
        }
    };

    const handleViewCalendar = () => {
        router.push('/employee/view-calendar');
    };

    const handleApproveClick = (leave) => {
        setSelectedLeave(leave);
        setApproveDialogOpen(true);
    };

    const handleRejectClick = (leave) => {
        setSelectedLeave(leave);
        setRejectDialogOpen(true);
    };

    const handleViewTeamLeaveClick = (leave) => {
        setSelectedLeave(leave);
        setViewLeaveDialog(true);
    };

    const handleApproveTeamLeave = () => {
        if (!selectedLeave || !user) return;

        try {
            const result = updateLeaveStatus(
                user.id,
                selectedLeave.id,
                LEAVE_STATUS.TL_APPROVED,
                remarks,
                user
            );

            if (result.success) {
                setActionSuccess('Leave approved! Sent to Admin for final approval.');
                setApproveDialogOpen(false);
                setRemarks('');
                loadDashboardData(user.id, isUserTeamLead);

                setTimeout(() => {
                    setActionSuccess('');
                }, 3000);
            } else {
                setActionError(result.message || 'Failed to approve leave');
            }
        } catch (error) {
            setActionError('An error occurred while approving the leave');
            console.error('Error approving leave:', error);
        }
    };

    const handleRejectTeamLeave = () => {
        if (!selectedLeave || !user) return;

        try {
            const result = updateLeaveStatus(
                user.id,
                selectedLeave.id,
                LEAVE_STATUS.TL_REJECTED,
                remarks,
                user
            );

            if (result.success) {
                setActionSuccess('Leave rejected successfully!');
                setRejectDialogOpen(false);
                setRemarks('');
                loadDashboardData(user.id, isUserTeamLead);

                setTimeout(() => {
                    setActionSuccess('');
                }, 3000);
            } else {
                setActionError(result.message || 'Failed to reject leave');
            }
        } catch (error) {
            setActionError('An error occurred while rejecting the leave');
            console.error('Error rejecting leave:', error);
        }
    };

    const handleLogout = () => {
        logoutUser();
        router.push('/login');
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

    const getDayName = (dateStr) => {
        try {
            const date = new Date(dateStr);
            return date.toLocaleDateString('en-US', { weekday: 'short' });
        } catch (error) {
            return '-';
        }
    };

    useEffect(() => {
        if (user) {
            const monthlyAtt = getMonthlyAttendance(user.id, currentYear, currentMonth);
            setMonthlyAttendance(monthlyAtt);
        }
    }, [currentMonth, currentYear, user]);

    const getEmployeeName = (employeeId) => {
        const employee = getEmployeeById(employeeId);
        return employee ? employee.name : 'Unknown Employee';
    };

    const getEmployeeDepartment = (employeeId) => {
        const employee = getEmployeeById(employeeId);
        return employee ? employee.department : 'Unknown';
    };

    const getEmployeeEmail = (employeeId) => {
        const employee = getEmployeeById(employeeId);
        return employee ? employee.email : 'N/A';
    };

    const getEmployeePhone = (employeeId) => {
        const employee = getEmployeeById(employeeId);
        return employee ? employee.phone : 'N/A';
    };

    const getEmployeePosition = (employeeId) => {
        const employee = getEmployeeById(employeeId);
        return employee ? employee.position : 'N/A';
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        try {
            return new Date(dateString).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
        } catch (error) {
            return dateString;
        }
    };

    const handleTeamViewTabChange = (event, newValue) => {
        setTeamViewTab(newValue);
    };

    if (loading) {
        return (
            <Box sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: '100vh'
            }}>
                <CircularProgress />
                <Typography sx={{ ml: 2 }}>Loading Dashboard...</Typography>
            </Box>
        );
    }

    if (!user) {
        return null;
    }

    const commonStats = [
        {
            title: 'Attendance %',
            value: attendanceStats ? `${attendanceStats.attendancePercentage || 0}%` : '0%',
            icon: <TrendingUp />,
            color: '#1976d2',
            description: 'This month'
        },
        {
            title: 'Leave Balance',
            value: leaveStats ? leaveStats.available.toString() : '0',
            icon: <EventAvailable />,
            color: '#2e7d32',
            description: 'Days available'
        },
        {
            title: 'Used Leaves',
            value: leaveStats ? leaveStats.totalUsed.toString() : '0',
            icon: <TimeToLeave />,
            color: '#ed6c02',
            description: 'This year'
        },
        {
            title: 'Pending Requests',
            value: leaveStats ? leaveStats.pending.toString() : '0',
            icon: <Schedule />,
            color: '#9c27b0',
            description: 'Approval pending'
        },
    ];

    const teamLeadStats = isUserTeamLead && teamData ? [
        {
            title: 'Team Members',
            value: teamData.teamMembers.toString(),
            icon: <Group />,
            color: '#1976d2',
            description: 'Your team size'
        },
        {
            title: 'Pending Team Leaves',
            value: teamData.pendingLeaves.toString(),
            icon: <PendingActions />,
            color: '#2e7d32',
            description: 'Need your approval',
            badge: true
        },
    ] : [];

    const isCheckedIn = todayAttendance && todayAttendance.inTime;
    const isCheckedOut = todayAttendance && todayAttendance.outTime;

    const monthNames = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];

    return (
        <LocalizationProvider dateAdapter={AdapterDateFns}>
            <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
                {/* Header */}
                <Paper
                    sx={{
                        bgcolor: isUserTeamLead ? 'primary.main' : 'success.main',
                        color: 'white',
                        p: 3,
                        borderRadius: 0,
                        boxShadow: 3,
                    }}
                >
                    <Container maxWidth="lg">
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                {isUserTeamLead ? (
                                    <SupervisorAccount sx={{ fontSize: 40 }} />
                                ) : (
                                    <People sx={{ fontSize: 40 }} />
                                )}
                                <Box>
                                    <Typography variant="h5" fontWeight={600}>
                                        {isUserTeamLead ? 'Team Lead Dashboard' : 'Employee Dashboard'}
                                    </Typography>
                                    <Typography variant="body2" sx={{ opacity: 0.9 }}>
                                        {isUserTeamLead ?
                                            `Managing ${teamData?.teamMembers || 0} team members` :
                                            'Welcome to your workspace'}
                                    </Typography>
                                </Box>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                                <Box sx={{ textAlign: 'right' }}>
                                    <Typography variant="body1" fontWeight={500}>
                                        {user.name}
                                        {isUserTeamLead && (
                                            <Chip
                                                label="Team Lead"
                                                size="small"
                                                sx={{ ml: 1, bgcolor: 'white', color: 'primary.main' }}
                                            />
                                        )}
                                    </Typography>
                                    <Typography variant="body2" sx={{ opacity: 0.9 }}>
                                        {user.email}
                                    </Typography>
                                    {!isUserTeamLead && user.teamLead && (
                                        <Typography variant="caption" sx={{ opacity: 0.8, display: 'block' }}>
                                            Team Lead: {getTeamLeadName(user.id)}
                                        </Typography>
                                    )}
                                </Box>
                                <Avatar sx={{ bgcolor: isUserTeamLead ? 'primary.dark' : 'success.dark' }}>
                                    {user.name.charAt(0)}
                                </Avatar>
                                <Button
                                    variant="outlined"
                                    onClick={handleLogout}
                                    sx={{
                                        color: 'white',
                                        borderColor: 'white',
                                        '&:hover': {
                                            bgcolor: 'rgba(255,255,255,0.1)',
                                            borderColor: 'white'
                                        }
                                    }}
                                    startIcon={<Logout />}
                                >
                                    Logout
                                </Button>
                            </Box>
                        </Box>
                    </Container>
                </Paper>

                {/* Main Content */}
                <Container maxWidth="lg" sx={{ py: 4 }}>
                    {/* Success and Error Messages */}
                    {leaveSuccess && (
                        <Alert severity="success" sx={{ mb: 3 }}>
                            Leave application submitted successfully! Waiting for HR approval.
                        </Alert>
                    )}
                    {actionSuccess && (
                        <Alert severity="success" sx={{ mb: 3 }}>
                            {actionSuccess}
                        </Alert>
                    )}
                    {actionError && (
                        <Alert severity="error" sx={{ mb: 3 }}>
                            {actionError}
                        </Alert>
                    )}

                    <Typography variant="h4" sx={{ mb: 4, color: 'text.primary' }}>
                        Welcome back, {user.name.split(' ')[0]}! 👋
                    </Typography>

                    {/* Time Entry Section */}
                    <Paper sx={{ p: 3, mb: 4, bgcolor: 'primary.50' }}>
                        <Typography variant="h6" sx={{ mb: 3, color: 'primary.main' }}>
                            📅 Today's Attendance - {getTodayDate()}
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

                                    {/* ✅ YEH CHANGE KARNA HAI - Apply Leave aur View Calendar buttons ek saath */}
                                    <Box sx={{ display: 'flex', gap: 2 }}>
                                        <Button
                                            variant="outlined"
                                            size="large"
                                            startIcon={<TimeToLeave />}
                                            onClick={() => setLeaveDialogOpen(true)}
                                        >
                                            Apply Leave
                                        </Button>

                                        {/* ✅ YEH ADD KARNA HAI - View Calendar Button */}
                                        <Button
                                            variant="contained"
                                            size="large"
                                            startIcon={<CalendarMonth />}
                                            onClick={handleViewCalendar}
                                            sx={{
                                                bgcolor: 'warning.main',
                                                '&:hover': { bgcolor: 'warning.dark' }
                                            }}
                                        >
                                            View Calendar
                                            {holidayBadgeCount > 0 && (
                                                <Badge
                                                    badgeContent={holidayBadgeCount}
                                                    color="error"
                                                    sx={{ ml: 1 }}
                                                />
                                            )}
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

                    {/* Stats Cards */}
                    <Grid container spacing={3} sx={{ mb: 4 }}>
                        {/* Common Stats for all employees */}
                        {commonStats.map((stat, index) => (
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

                        {/* Team Lead specific stats */}
                        {teamLeadStats.map((stat, index) => (
                            <Grid item xs={12} sm={6} md={3} key={`team-${index}`}>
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
                                            {stat.badge && parseInt(stat.value) > 0 && (
                                                <Badge
                                                    badgeContent={stat.value}
                                                    color="error"
                                                    sx={{ ml: 'auto' }}
                                                />
                                            )}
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

                    {/* Personal Leaves and Monthly Attendance Section */}
                    <Grid container spacing={3} sx={{ mb: 4 }}>
                        <Grid item xs={12} md={6}>
                            <Paper sx={{ p: 3, height: '100%' }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                                    <Typography variant="h6">
                                        📝 Your Recent Leaves
                                    </Typography>
                                    <Button
                                        variant="outlined"
                                        size="small"
                                        startIcon={<TimeToLeave />}
                                        onClick={() => setLeaveDialogOpen(true)}
                                    >
                                        Apply New
                                    </Button>
                                </Box>

                                {leaves.length > 0 ? (
                                    <Stack spacing={2}>
                                        {leaves.map((leave) => (
                                            <Card key={leave.id} variant="outlined">
                                                <CardContent sx={{ py: 2 }}>
                                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                                                        <Box>
                                                            <Typography variant="subtitle2" fontWeight={600}>
                                                                {getLeaveTypeLabel(leave.type)}
                                                            </Typography>
                                                            <Typography variant="caption" color="text.secondary">
                                                                {formatDate(leave.startDate)} to {formatDate(leave.endDate)} ({leave.days || '1'} day)
                                                            </Typography>
                                                        </Box>
                                                        <Chip
                                                            label={getLeaveStatusLabel(leave)}
                                                            size="small"
                                                            color={getLeaveStatusColor(leave.status)}
                                                        />
                                                    </Box>
                                                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                                                        {leave.reason?.substring(0, 80)}...
                                                    </Typography>
                                                </CardContent>
                                            </Card>
                                        ))}
                                    </Stack>
                                ) : (
                                    <Box sx={{ textAlign: 'center', py: 4 }}>
                                        <TimeToLeave sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
                                        <Typography variant="body2" color="text.secondary">
                                            No leave applications yet
                                        </Typography>
                                        <Button
                                            variant="outlined"
                                            size="small"
                                            sx={{ mt: 2 }}
                                            onClick={() => setLeaveDialogOpen(true)}
                                        >
                                            Apply for your first leave
                                        </Button>
                                    </Box>
                                )}
                            </Paper>
                        </Grid>

                        {/* Monthly Attendance Summary */}
                        <Grid item xs={12} md={6}>
                            <Paper sx={{ p: 3, height: '100%' }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                                    <Typography variant="h6">
                                        📊 {monthNames[currentMonth - 1]} Attendance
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
                                                                    day.status === 'present' ? 'success' :
                                                                        day.status === 'absent' ? 'error' :
                                                                            day.status === 'leave' ? 'warning' : 'default'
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
                                    <Box sx={{ textAlign: 'center', py: 4 }}>
                                        <CalendarToday sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
                                        <Typography variant="body2" color="text.secondary">
                                            No attendance data available
                                        </Typography>
                                    </Box>
                                )}
                            </Paper>
                        </Grid>
                    </Grid>

                    {/* Team Lead Section - Only show if user is Team Lead */}
                    {isUserTeamLead && teamData && (
                        <Paper sx={{ p: 3, mb: 4, border: '1px solid', borderColor: 'divider' }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                                <Box>
                                    <Typography variant="h6">
                                        👥 Team Management
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Manage your team members and their leave requests
                                    </Typography>
                                </Box>
                                <Badge
                                    badgeContent={pendingTeamLeaves.length}
                                    color="error"
                                    sx={{ mr: 2 }}
                                >
                                    <PendingActions />
                                </Badge>
                            </Box>

                            <Grid container spacing={3}>
                                <Grid item xs={12} md={6}>
                                    <Card variant="outlined">
                                        <CardContent>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                                                <Group color="primary" />
                                                <Typography variant="subtitle1" fontWeight={600}>
                                                    Team Members
                                                </Typography>
                                            </Box>
                                            <Typography variant="h4" sx={{ mb: 1 }}>
                                                {teamData.teamMembers}
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                Employees under your supervision
                                            </Typography>
                                        </CardContent>
                                    </Card>
                                </Grid>
                                <Grid item xs={12} md={6}>
                                    <Card variant="outlined">
                                        <CardContent>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                                                <PendingActions color="warning" />
                                                <Typography variant="subtitle1" fontWeight={600}>
                                                    Pending Leaves
                                                </Typography>
                                            </Box>
                                            <Typography variant="h4" sx={{ mb: 1 }}>
                                                {teamData.pendingLeaves}
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                Leave requests awaiting your approval
                                            </Typography>
                                        </CardContent>
                                    </Card>
                                </Grid>
                            </Grid>

                            {pendingTeamLeaves.length > 0 && (
                                <Box sx={{ mt: 3 }}>
                                    <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2 }}>
                                        Pending Leave Requests
                                    </Typography>
                                    <Stack spacing={2}>
                                        {pendingTeamLeaves.slice(0, 3).map((leave) => (
                                            <Card key={leave.id} variant="outlined">
                                                <CardContent sx={{ py: 2 }}>
                                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                                                        <Box>
                                                            <Typography variant="subtitle2" fontWeight={600}>
                                                                {getEmployeeName(leave.employeeId)}
                                                            </Typography>
                                                            <Typography variant="caption" color="text.secondary">
                                                                {getEmployeeDepartment(leave.employeeId)}
                                                            </Typography>
                                                        </Box>
                                                        <Chip
                                                            label={getLeaveTypeLabel(leave.type)}
                                                            size="small"
                                                            color={leave.type === 'casual' ? 'warning' : 'error'}
                                                        />
                                                    </Box>
                                                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                                        {leave.reason?.substring(0, 60)}...
                                                    </Typography>
                                                    <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                                                        <Tooltip title="View Details">
                                                            <IconButton
                                                                size="small"
                                                                onClick={() => handleViewTeamLeaveClick(leave)}
                                                            >
                                                                <Visibility fontSize="small" />
                                                            </IconButton>
                                                        </Tooltip>
                                                        <Button
                                                            size="small"
                                                            variant="contained"
                                                            color="success"
                                                            startIcon={<CheckCircle />}
                                                            onClick={() => handleApproveClick(leave)}
                                                        >
                                                            Approve
                                                        </Button>
                                                        <Button
                                                            size="small"
                                                            variant="outlined"
                                                            color="error"
                                                            startIcon={<Cancel />}
                                                            onClick={() => handleRejectClick(leave)}
                                                        >
                                                            Reject
                                                        </Button>
                                                    </Box>
                                                </CardContent>
                                            </Card>
                                        ))}
                                    </Stack>
                                </Box>
                            )}
                        </Paper>
                    )}
                </Container>

                {/* Leave Application Dialog */}
                <Dialog open={leaveDialogOpen} onClose={() => setLeaveDialogOpen(false)} maxWidth="sm" fullWidth>
                    <DialogTitle>Apply for Leave</DialogTitle>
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
                                    <MenuItem value={LEAVE_TYPES.EMERGENCY}>Emergency Leave</MenuItem>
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

                {/* View Team Leave Details Dialog */}
                <Dialog
                    open={viewLeaveDialog}
                    onClose={() => setViewLeaveDialog(false)}
                    maxWidth="md"
                    fullWidth
                >
                    <DialogTitle>
                        <Typography variant="h6">Leave Request Details</Typography>
                    </DialogTitle>
                    <DialogContent dividers>
                        {selectedLeave && (
                            <Grid container spacing={3}>
                                <Grid item xs={12} md={6}>
                                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                        Employee Information
                                    </Typography>
                                    <Card variant="outlined" sx={{ p: 2 }}>
                                        <Stack spacing={2}>
                                            <Box>
                                                <Typography variant="caption" color="text.secondary">
                                                    Name
                                                </Typography>
                                                <Typography variant="body1">
                                                    {getEmployeeName(selectedLeave.employeeId)}
                                                </Typography>
                                            </Box>
                                            <Box>
                                                <Typography variant="caption" color="text.secondary">
                                                    Department
                                                </Typography>
                                                <Typography variant="body1">
                                                    {getEmployeeDepartment(selectedLeave.employeeId)}
                                                </Typography>
                                            </Box>
                                            <Box>
                                                <Typography variant="caption" color="text.secondary">
                                                    Leave Type
                                                </Typography>
                                                <Chip
                                                    label={getLeaveTypeLabel(selectedLeave.type)}
                                                    color={selectedLeave.type === 'casual' ? 'warning' : 'error'}
                                                    size="small"
                                                    sx={{ ml: 1 }}
                                                />
                                            </Box>
                                        </Stack>
                                    </Card>
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                        Leave Information
                                    </Typography>
                                    <Card variant="outlined" sx={{ p: 2 }}>
                                        <Stack spacing={2}>
                                            <Box>
                                                <Typography variant="caption" color="text.secondary">
                                                    Dates
                                                </Typography>
                                                <Typography variant="body1">
                                                    {formatDate(selectedLeave.startDate)} - {formatDate(selectedLeave.endDate)}
                                                </Typography>
                                            </Box>
                                            <Box>
                                                <Typography variant="caption" color="text.secondary">
                                                    Duration
                                                </Typography>
                                                <Typography variant="body1">
                                                    {selectedLeave.days} day(s)
                                                </Typography>
                                            </Box>
                                            <Box>
                                                <Typography variant="caption" color="text.secondary">
                                                    Applied On
                                                </Typography>
                                                <Typography variant="body1">
                                                    {formatDate(selectedLeave.appliedDate)}
                                                </Typography>
                                            </Box>
                                            <Box>
                                                <Typography variant="caption" color="text.secondary">
                                                    Current Status
                                                </Typography>
                                                <Chip
                                                    label={getLeaveStatusLabel(selectedLeave)}
                                                    color={getLeaveStatusColor(selectedLeave.status)}
                                                    size="small"
                                                    sx={{ ml: 1 }}
                                                />
                                            </Box>
                                        </Stack>
                                    </Card>
                                </Grid>

                                <Grid item xs={12}>
                                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                        Reason for Leave
                                    </Typography>
                                    <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.default' }}>
                                        <Typography variant="body1">
                                            {selectedLeave.reason}
                                        </Typography>
                                    </Paper>
                                </Grid>
                            </Grid>
                        )}
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setViewLeaveDialog(false)}>Close</Button>
                        {isUserTeamLead && selectedLeave?.status === LEAVE_STATUS.HR_APPROVED && (
                            <>
                                <Button
                                    variant="contained"
                                    color="success"
                                    startIcon={<CheckCircle />}
                                    onClick={() => {
                                        setViewLeaveDialog(false);
                                        setApproveDialogOpen(true);
                                    }}
                                >
                                    Approve
                                </Button>
                                <Button
                                    variant="outlined"
                                    color="error"
                                    startIcon={<Cancel />}
                                    onClick={() => {
                                        setViewLeaveDialog(false);
                                        setRejectDialogOpen(true);
                                    }}
                                >
                                    Reject
                                </Button>
                            </>
                        )}
                    </DialogActions>
                </Dialog>

                {/* Approve Leave Dialog */}
                <Dialog
                    open={approveDialogOpen}
                    onClose={() => setApproveDialogOpen(false)}
                    maxWidth="sm"
                    fullWidth
                >
                    <DialogTitle>
                        <Typography variant="h6">Approve Leave Request</Typography>
                    </DialogTitle>
                    <DialogContent>
                        {selectedLeave && (
                            <>
                                <DialogContentText paragraph sx={{ mb: 3 }}>
                                    You are about to approve leave request from{' '}
                                    <strong>{getEmployeeName(selectedLeave.employeeId)}</strong> for{' '}
                                    <strong>{selectedLeave.days} day(s)</strong>.
                                </DialogContentText>

                                <TextField
                                    autoFocus
                                    margin="dense"
                                    label="Remarks (Optional)"
                                    type="text"
                                    fullWidth
                                    multiline
                                    rows={3}
                                    value={remarks}
                                    onChange={(e) => setRemarks(e.target.value)}
                                    placeholder="Add any comments or instructions..."
                                />
                            </>
                        )}
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setApproveDialogOpen(false)}>Cancel</Button>
                        <Button
                            onClick={handleApproveTeamLeave}
                            variant="contained"
                            color="success"
                            startIcon={<CheckCircle />}
                        >
                            Approve Leave
                        </Button>
                    </DialogActions>
                </Dialog>

                {/* Reject Leave Dialog */}
                <Dialog
                    open={rejectDialogOpen}
                    onClose={() => setRejectDialogOpen(false)}
                    maxWidth="sm"
                    fullWidth
                >
                    <DialogTitle>
                        <Typography variant="h6">Reject Leave Request</Typography>
                    </DialogTitle>
                    <DialogContent>
                        {selectedLeave && (
                            <>
                                <DialogContentText paragraph sx={{ mb: 3 }}>
                                    You are about to reject leave request from{' '}
                                    <strong>{getEmployeeName(selectedLeave.employeeId)}</strong>.
                                </DialogContentText>

                                <TextField
                                    autoFocus
                                    margin="dense"
                                    label="Reason for Rejection *"
                                    type="text"
                                    fullWidth
                                    multiline
                                    rows={3}
                                    required
                                    value={remarks}
                                    onChange={(e) => setRemarks(e.target.value)}
                                    error={!remarks}
                                    helperText={!remarks ? "Please provide a reason for rejection" : ""}
                                    placeholder="Explain why this leave request cannot be approved..."
                                />
                            </>
                        )}
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setRejectDialogOpen(false)}>Cancel</Button>
                        <Button
                            onClick={handleRejectTeamLeave}
                            variant="contained"
                            color="error"
                            startIcon={<Cancel />}
                            disabled={!remarks}
                        >
                            Reject Leave
                        </Button>
                    </DialogActions>
                </Dialog>
            </Box>
        </LocalizationProvider>
    );
}