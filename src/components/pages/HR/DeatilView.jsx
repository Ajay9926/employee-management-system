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
    Chip,
    Divider,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Button,
    Alert,
    Stack,
    LinearProgress,
    Tabs,
    Tab,
    IconButton,
    Tooltip,
} from '@mui/material';
import {
    ArrowBack,
    Email,
    Phone,
    Badge,
    Engineering,
    SupervisorAccount,
    Business,
    AccessTime,
    TimeToLeave,
    CalendarToday,
    History,
    Person,
    Edit,
    Print,
    Download,
    AttachMoney,
    MonetizationOn,
    AccountBalance,
} from '@mui/icons-material';
import { getCurrentUser } from '@/utils/auth';
import { DEMO_USERS } from '@/utils/constants';
import {
    getLeaveStats,
    getEmployeeLeaves,
    getLeaveTypeLabel,
    getLeaveStatusLabel,
    getLeaveStatusColor,
    LEAVE_TYPES,
    LEAVE_STATUS,
} from '@/utils/leave';
import {
    getAttendanceStats,
    getMonthlyAttendance,
} from '@/utils/attendance';
import HRHeader from '@/components/Layout/HRHeader';

export default function DetailView({ employeeId }) {
    const router = useRouter();
    const [user, setUser] = useState(null);
    const [employee, setEmployee] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [leaveStats, setLeaveStats] = useState(null);
    const [attendanceStats, setAttendanceStats] = useState(null);
    const [leaves, setLeaves] = useState([]);
    const [monthlyAttendance, setMonthlyAttendance] = useState([]);
    const [activeTab, setActiveTab] = useState(0);

    useEffect(() => {
        const currentUser = getCurrentUser();
        if (!currentUser) {
            router.push('/login');
        } else {
            setUser(currentUser);
            loadEmployeeDetails();
        }
    }, [employeeId, router]);

    const loadEmployeeDetails = () => {
        try {
            setLoading(true);
            setError('');

            let foundEmployee = DEMO_USERS.find(emp => emp.id === employeeId);

            if (!foundEmployee) {
                const addedEmployees = JSON.parse(localStorage.getItem('employees') || '[]');
                foundEmployee = addedEmployees.find(emp => emp.id === employeeId);
            }

            if (!foundEmployee) {
                setError('Employee not found');
                setLoading(false);
                return;
            }

            setEmployee(foundEmployee);

            const stats = getLeaveStats(employeeId);
            setLeaveStats(stats);

            const attStats = getAttendanceStats(employeeId);
            setAttendanceStats(attStats);

            const empLeaves = getEmployeeLeaves(employeeId);
            setLeaves(empLeaves);

            const currentDate = new Date();
            const monthlyAtt = getMonthlyAttendance(employeeId, currentDate.getFullYear(), currentDate.getMonth() + 1);
            setMonthlyAttendance(monthlyAtt);

            let presentDays = 0;
            let leaveDays = 0;
            let absentDays = 0;

            monthlyAtt.forEach(day => {
                const status = day.status?.toLowerCase();
                if (status === 'present') presentDays++;
                else if (status === 'leave') leaveDays++;
                else if (status === 'absent') absentDays++;
            });

            const totalDays = presentDays + leaveDays + absentDays;
            const attendancePercentage = totalDays > 0
                ? Math.round((presentDays / totalDays) * 100)
                : 0;

            setAttendanceStats({
                presentDays,
                leaveDays,
                absentDays,
                attendancePercentage,
                totalDays
            });

            setLoading(false);
        } catch (error) {
            console.error('Error loading employee details:', error);
            setError('Failed to load employee details');
            setLoading(false);
        }
    };

    const getTeamLeadName = () => {
        if (!employee || !employee.teamLead) return 'Not Assigned';

        const demoLead = DEMO_USERS.find(user => user.id === employee.teamLead);
        if (demoLead) return demoLead.name;

        const addedEmployees = JSON.parse(localStorage.getItem('employees') || '[]');
        const addedLead = addedEmployees.find(emp => emp.id === employee.teamLead);
        if (addedLead) return addedLead.name;

        return employee.teamLeadName || 'Not Assigned';
    };

    const getRoleLabel = (role) => {
        switch (role) {
            case 'owner': return 'Admin';
            case 'hr': return 'HR';
            case 'employee': return 'Employee';
            default: return role;
        }
    };

    const getRoleColor = (role) => {
        switch (role) {
            case 'owner': return 'secondary';
            case 'hr': return 'warning';
            case 'employee': return 'success';
            default: return 'default';
        }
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

    const formatCurrency = (amount) => {
        if (!amount) return '₹0';
        return `₹${amount.toLocaleString('en-IN')}`;
    };

    const calculateDailyRate = () => {
        if (!employee || !employee.salary) return 0;
        return Math.round(employee.salary / 22); 
    };

    const calculateHourlyRate = () => {
        if (!employee || !employee.salary) return 0;
        return Math.round(employee.salary / 22 / 8); 
    };

    const handleEdit = () => {
        if (user?.role === 'hr') {
            router.push(`/hr/edit-employee/${employeeId}`);
        }
    };

    const handlePrint = () => {
        window.print();
    };

    const handleExport = () => {
        const data = {
            employee,
            leaveStats,
            attendanceStats,
            leaves: leaves.slice(0, 10),
            monthlyAttendance: monthlyAttendance.slice(0, 10),
        };
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `employee_${employeeId}_details.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    if (loading) {
        return (
            <Box sx={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
            }}>
                <Box sx={{ width: '100%', maxWidth: 400 }}>
                    <Typography variant="h6" sx={{ mb: 2, textAlign: 'center' }}>Loading Employee Details...</Typography>
                    <LinearProgress />
                </Box>
            </Box>
        );
    }

    if (error || !employee) {
        return (
            <Box sx={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
            }}>
                <Container maxWidth="sm">
                    <Paper sx={{ p: 4, textAlign: 'center' }}>
                        <Typography variant="h6" color="error" sx={{ mb: 2 }}>
                            {error || 'Employee not found'}
                        </Typography>
                        <Button
                            variant="contained"
                            startIcon={<ArrowBack />}
                            onClick={() => router.back()}
                        >
                            Go Back
                        </Button>
                    </Paper>
                </Container>
            </Box>
        );
    }

    const leaveTypeStats = {
        [LEAVE_TYPES.CASUAL]: { used: 0, pending: 0, approved: 0, rejected: 0 },
        [LEAVE_TYPES.SICK]: { used: 0, pending: 0, approved: 0, rejected: 0 },
        [LEAVE_TYPES.EMERGENCY]: { used: 0, pending: 0, approved: 0, rejected: 0 },
        [LEAVE_TYPES.ANNUAL]: { used: 0, pending: 0, approved: 0, rejected: 0 },
    };

    leaves.forEach(leave => {
        if (leaveTypeStats[leave.type]) {
            if (leave.status === LEAVE_STATUS.ADMIN_APPROVED) {
                leaveTypeStats[leave.type].used += leave.days || 1;
                leaveTypeStats[leave.type].approved += leave.days || 1;
            } else if (leave.status === LEAVE_STATUS.HR_APPROVED || leave.status === LEAVE_STATUS.TL_APPROVED) {
                leaveTypeStats[leave.type].pending += leave.days || 1;
            } else if (leave.status === LEAVE_STATUS.HR_REJECTED || leave.status === LEAVE_STATUS.TL_REJECTED) {
                leaveTypeStats[leave.type].rejected += leave.days || 1;
            }
        }
    });

    const PersonalInfoCard = () => (
        <Card sx={{ height: '100%' }}>
            <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Person /> Personal Information
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                        {user?.role === 'hr' && (
                            <Tooltip title="Edit Employee">
                                <IconButton size="small" color="primary" onClick={handleEdit}>
                                    <Edit fontSize="small" />
                                </IconButton>
                            </Tooltip>
                        )}
                        <Tooltip title="Print">
                            <IconButton size="small" onClick={handlePrint}>
                                <Print fontSize="small" />
                            </IconButton>
                        </Tooltip>
                        <Tooltip title="Export">
                            <IconButton size="small" onClick={handleExport}>
                                <Download fontSize="small" />
                            </IconButton>
                        </Tooltip>
                    </Box>
                </Box>
                <Grid container spacing={2}>
                    <Grid item xs={12}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                            <Avatar sx={{ width: 80, height: 80, bgcolor: 'primary.main', fontSize: '2rem' }}>
                                {employee.name.charAt(0)}
                            </Avatar>
                            <Box>
                                <Typography variant="h5" fontWeight={600}>
                                    {employee.name}
                                </Typography>
                                <Chip
                                    label={getRoleLabel(employee.role)}
                                    color={getRoleColor(employee.role)}
                                    size="small"
                                    sx={{ mt: 1 }}
                                />
                                {(employee.subRole === 'Team Lead' || employee.isTeamLead) && (
                                    <Chip
                                        label="Team Lead"
                                        size="small"
                                        color="primary"
                                        variant="outlined"
                                        sx={{ ml: 1, mt: 1 }}
                                    />
                                )}
                            </Box>
                        </Box>
                    </Grid>

                    <Grid item xs={12}>
                        <Divider sx={{ my: 2 }} />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                            <Badge fontSize="small" sx={{ verticalAlign: 'middle', mr: 1 }} />
                            Employee ID
                        </Typography>
                        <Typography variant="body1" fontWeight={500}>
                            {employee.id}
                        </Typography>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                            <Email fontSize="small" sx={{ verticalAlign: 'middle', mr: 1 }} />
                            Email Address
                        </Typography>
                        <Typography variant="body1" fontWeight={500}>
                            {employee.email}
                        </Typography>
                    </Grid>

                    {employee.phone && (
                        <Grid item xs={12} md={6}>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                                <Phone fontSize="small" sx={{ verticalAlign: 'middle', mr: 1 }} />
                                Phone Number
                            </Typography>
                            <Typography variant="body1" fontWeight={500}>
                                {employee.phone}
                            </Typography>
                        </Grid>
                    )}

                    <Grid item xs={12} md={6}>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                            <Business fontSize="small" sx={{ verticalAlign: 'middle', mr: 1 }} />
                            Company
                        </Typography>
                        <Typography variant="body1" fontWeight={500}>
                            {employee.company}
                        </Typography>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                            <Engineering fontSize="small" sx={{ verticalAlign: 'middle', mr: 1 }} />
                            Department
                        </Typography>
                        <Typography variant="body1" fontWeight={500}>
                            {employee.department}
                        </Typography>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                            <SupervisorAccount fontSize="small" sx={{ verticalAlign: 'middle', mr: 1 }} />
                            Designation
                        </Typography>
                        <Typography variant="body1" fontWeight={500}>
                            {employee.subRole || 'Employee'}
                        </Typography>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                            <SupervisorAccount fontSize="small" sx={{ verticalAlign: 'middle', mr: 1 }} />
                            Team Lead
                        </Typography>
                        <Typography variant="body1" fontWeight={500}>
                            {getTeamLeadName()}
                        </Typography>
                    </Grid>

                    {employee.joinDate && (
                        <Grid item xs={12} md={6}>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                                <CalendarToday fontSize="small" sx={{ verticalAlign: 'middle', mr: 1 }} />
                                Join Date
                            </Typography>
                            <Typography variant="body1" fontWeight={500}>
                                {formatDate(employee.joinDate)}
                            </Typography>
                        </Grid>
                    )}

                    {/* Salary Information Section */}
                    <Grid item xs={12}>
                        <Divider sx={{ my: 2 }} />
                        <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                            <AttachMoney /> Salary Information
                        </Typography>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <Card variant="outlined" sx={{ bgcolor: 'success.50', borderColor: 'success.light' }}>
                            <CardContent sx={{ py: 2, px: 2 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                                    <MonetizationOn color="success" />
                                    <Typography variant="subtitle2" color="text.secondary">
                                        Monthly Salary
                                    </Typography>
                                </Box>
                                <Typography variant="h5" fontWeight={600} color="success.main">
                                    {formatCurrency(employee.salary || 0)}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <Card variant="outlined" sx={{ bgcolor: 'primary.50', borderColor: 'primary.light' }}>
                            <CardContent sx={{ py: 2, px: 2 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                                    <AccountBalance color="primary" />
                                    <Typography variant="subtitle2" color="text.secondary">
                                        Annual Salary
                                    </Typography>
                                </Box>
                                <Typography variant="h5" fontWeight={600} color="primary.main">
                                    {formatCurrency((employee.salary || 0) * 12)}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>
            </CardContent>
        </Card>
    );

    const LeaveStatsCard = () => (
        <Card sx={{ height: '100%' }}>
            <CardContent>
                <Typography variant="h6" sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
                    <TimeToLeave /> Leave Statistics
                </Typography>

                {/* Overall Stats */}
                <Box sx={{ mb: 4 }}>
                    <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2 }}>
                        Overall Summary
                    </Typography>
                    <Grid container spacing={2}>
                        <Grid item xs={6}>
                            <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'success.light', color: 'success.contrastText' }}>
                                <Typography variant="h5" fontWeight={600}>
                                    {leaveStats?.available || 0}
                                </Typography>
                                <Typography variant="caption">
                                    Available
                                </Typography>
                            </Paper>
                        </Grid>
                        <Grid item xs={6}>
                            <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'warning.light', color: 'warning.contrastText' }}>
                                <Typography variant="h5" fontWeight={600}>
                                    {leaveStats?.pending || 0}
                                </Typography>
                                <Typography variant="caption">
                                    Pending
                                </Typography>
                            </Paper>
                        </Grid>
                        <Grid item xs={6}>
                            <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'info.light', color: 'info.contrastText' }}>
                                <Typography variant="h5" fontWeight={600}>
                                    {leaveStats?.totalUsed || 0}
                                </Typography>
                                <Typography variant="caption">
                                    Used
                                </Typography>
                            </Paper>
                        </Grid>
                        <Grid item xs={6}>
                            <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'error.light', color: 'error.contrastText' }}>
                                <Typography variant="h5" fontWeight={600}>
                                    {leaveStats?.rejected || 0}
                                </Typography>
                                <Typography variant="caption">
                                    Rejected
                                </Typography>
                            </Paper>
                        </Grid>
                    </Grid>
                </Box>


            </CardContent>
        </Card>
    );

    const AttendanceStatsCard = () => (
        <Card sx={{ height: '100%' }}>
            <CardContent>
                <Typography variant="h6" sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
                    <AccessTime /> Attendance Statistics
                </Typography>

                <Grid container spacing={2}>
                    <Grid item xs={12}>
                        <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'primary.50' }}>
                            <Typography variant="h4" fontWeight={600} color="primary.main">
                                {attendanceStats?.attendancePercentage || 0}%
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                Attendance Rate
                            </Typography>
                        </Paper>
                    </Grid>

                    <Grid item xs={6}>
                        <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'success.50' }}>
                            <Typography variant="h4" fontWeight={600} color="success.main">
                                {attendanceStats?.presentDays || 0}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                Present Days
                            </Typography>
                        </Paper>
                    </Grid>

                    <Grid item xs={6}>
                        <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'error.50' }}>
                            <Typography variant="h4" fontWeight={600} color="error.main">
                                {attendanceStats?.absentDays || 0}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                Absent Days
                            </Typography>
                        </Paper>
                    </Grid>
                </Grid>


            </CardContent>
        </Card>
    );

    const RecentLeavesCard = () => (
        <Card sx={{ height: '100%' }}>
            <CardContent>
                <Typography variant="h6" sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
                    <History /> Recent Leave Applications
                </Typography>

                {leaves.length > 0 ? (
                    <TableContainer>
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell><strong>Type</strong></TableCell>
                                    <TableCell><strong>Dates</strong></TableCell>
                                    <TableCell><strong>Duration</strong></TableCell>
                                    <TableCell><strong>Status</strong></TableCell>
                                    <TableCell><strong>Applied On</strong></TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {leaves.slice(0, 5).map((leave) => (
                                    <TableRow key={leave.id} hover>
                                        <TableCell>
                                            <Chip
                                                label={getLeaveTypeLabel(leave.type)}
                                                size="small"
                                                color={
                                                    leave.type === LEAVE_TYPES.ANNUAL ? 'success' :
                                                        leave.type === LEAVE_TYPES.SICK ? 'error' :
                                                            leave.type === LEAVE_TYPES.CASUAL ? 'warning' :
                                                                leave.type === LEAVE_TYPES.EMERGENCY ? 'secondary' : 'default'
                                                }
                                            />
                                        </TableCell>
                                        <TableCell>
                                            {formatDate(leave.startDate)} - {formatDate(leave.endDate)}
                                        </TableCell>
                                        <TableCell>{leave.days || 1} day(s)</TableCell>
                                        <TableCell>
                                            <Chip
                                                label={getLeaveStatusLabel(leave)}
                                                size="small"
                                                color={getLeaveStatusColor(leave.status)}
                                            />
                                        </TableCell>
                                        <TableCell>{formatDate(leave.appliedDate)}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                ) : (
                    <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
                        No leave applications found
                    </Typography>
                )}

                {leaves.length > 5 && (
                    <Box sx={{ mt: 2, textAlign: 'center' }}>
                        <Button
                            size="small"
                            onClick={() => setActiveTab(1)}
                        >
                            View All Leaves ({leaves.length})
                        </Button>
                    </Box>
                )}
            </CardContent>
        </Card>
    );

    const AllLeavesTab = () => (
        <Card sx={{ mt: 3 }}>
            <CardContent>
                <Typography variant="h6" sx={{ mb: 3 }}>
                    All Leave Applications
                </Typography>

                {leaves.length > 0 ? (
                    <TableContainer>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell><strong>Type</strong></TableCell>
                                    <TableCell><strong>Start Date</strong></TableCell>
                                    <TableCell><strong>End Date</strong></TableCell>
                                    <TableCell><strong>Duration</strong></TableCell>
                                    <TableCell><strong>Reason</strong></TableCell>
                                    <TableCell><strong>Status</strong></TableCell>
                                    <TableCell><strong>Applied On</strong></TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {leaves.map((leave) => (
                                    <TableRow key={leave.id} hover>
                                        <TableCell>
                                            <Chip
                                                label={getLeaveTypeLabel(leave.type)}
                                                size="small"
                                                color={
                                                    leave.type === LEAVE_TYPES.ANNUAL ? 'success' :
                                                        leave.type === LEAVE_TYPES.SICK ? 'error' :
                                                            leave.type === LEAVE_TYPES.CASUAL ? 'warning' :
                                                                leave.type === LEAVE_TYPES.EMERGENCY ? 'secondary' : 'default'
                                                }
                                            />
                                        </TableCell>
                                        <TableCell>{formatDate(leave.startDate)}</TableCell>
                                        <TableCell>{formatDate(leave.endDate)}</TableCell>
                                        <TableCell>{leave.days || 1} day(s)</TableCell>
                                        <TableCell>
                                            <Tooltip title={leave.reason}>
                                                <Typography variant="body2" sx={{
                                                    maxWidth: 200,
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                    whiteSpace: 'nowrap'
                                                }}>
                                                    {leave.reason}
                                                </Typography>
                                            </Tooltip>
                                        </TableCell>
                                        <TableCell>
                                            <Chip
                                                label={getLeaveStatusLabel(leave)}
                                                size="small"
                                                color={getLeaveStatusColor(leave.status)}
                                            />
                                        </TableCell>
                                        <TableCell>{formatDate(leave.appliedDate)}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                ) : (
                    <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
                        No leave applications found
                    </Typography>
                )}
            </CardContent>
        </Card>
    );

    return (
        <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', }}>
            <HRHeader
                title="HR Dashboard"
                subtitle="Human Resources Management"
                showBackButton={true}
                showAddButton={true}
            />
            <Container maxWidth="lg">
                {/* Main Content Grid */}
                <Grid container spacing={3}>
                    {/* Left Column - Personal Info with Salary */}
                    <Grid item xs={12} md={4}>
                        <PersonalInfoCard />
                    </Grid>

                    {/* Middle Column - Leave Stats */}
                    <Grid item xs={12} md={4}>
                        <LeaveStatsCard />
                    </Grid>

                    {/* Right Column - Attendance Stats with Salary Impact */}
                    <Grid item xs={12} md={4}>
                        <AttendanceStatsCard />
                    </Grid>

                    {/* Full Width - Recent Leaves */}
                    <Grid item xs={12}>
                        <RecentLeavesCard />
                    </Grid>
                </Grid>

                {/* Tabs for Detailed Views */}
                <Box sx={{ mt: 4 }}>
                    <Paper>
                        <Tabs
                            value={activeTab}
                            onChange={(e, newValue) => setActiveTab(newValue)}
                            sx={{ borderBottom: 1, borderColor: 'divider' }}
                        >
                            <Tab label="Overview" />
                            <Tab label={`All Leaves (${leaves.length})`} />
                            <Tab label="Attendance History" />
                        </Tabs>

                        <Box sx={{ p: 3 }}>
                            {activeTab === 0 && (
                                <Grid container spacing={3}>
                                    <Grid item xs={12} md={6}>
                                        <Card>
                                            <CardContent>
                                                <Typography variant="h6" sx={{ mb: 2 }}>
                                                    Quick Summary
                                                </Typography>
                                                <Stack spacing={2}>
                                                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                                        <Typography variant="body2" color="text.secondary">
                                                            Total Leaves Applied:
                                                        </Typography>
                                                        <Typography variant="body1" fontWeight={500}>
                                                            {leaves.length}
                                                        </Typography>
                                                    </Box>
                                                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                                        <Typography variant="body2" color="text.secondary">
                                                            Approved Leaves:
                                                        </Typography>
                                                        <Typography variant="body1" fontWeight={500}>
                                                            {leaves.filter(l =>
                                                                l.status === LEAVE_STATUS.ADMIN_APPROVED ||
                                                                l.status === LEAVE_STATUS.HR_APPROVED ||
                                                                l.status === LEAVE_STATUS.TL_APPROVED
                                                            ).length}
                                                        </Typography>
                                                    </Box>
                                                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                                        <Typography variant="body2" color="text.secondary">
                                                            Pending Leaves:
                                                        </Typography>
                                                        <Typography variant="body1" fontWeight={500}>
                                                            {leaves.filter(l =>
                                                                l.status === LEAVE_STATUS.PENDING ||
                                                                l.status === LEAVE_STATUS.HR_APPROVED ||
                                                                l.status === LEAVE_STATUS.TL_APPROVED
                                                            ).length}
                                                        </Typography>
                                                    </Box>
                                                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                                        <Typography variant="body2" color="text.secondary">
                                                            Rejected Leaves:
                                                        </Typography>
                                                        <Typography variant="body1" fontWeight={500}>
                                                            {leaves.filter(l =>
                                                                l.status === LEAVE_STATUS.HR_REJECTED ||
                                                                l.status === LEAVE_STATUS.TL_REJECTED
                                                            ).length}
                                                        </Typography>
                                                    </Box>
                                                </Stack>
                                            </CardContent>
                                        </Card>
                                    </Grid>
                                    <Grid item xs={12} md={6}>
                                        <Card>
                                            <CardContent>
                                                <Typography variant="h6" sx={{ mb: 2 }}>
                                                    Current Status
                                                </Typography>
                                                <Alert
                                                    severity={
                                                        leaveStats?.pending > 0 ? "warning" :
                                                            leaveStats?.available > 5 ? "success" :
                                                                "info"
                                                    }
                                                >
                                                    {leaveStats?.pending > 0
                                                        ? `Has ${leaveStats.pending} pending leave request(s)`
                                                        : leaveStats?.available > 5
                                                            ? "Leave balance is healthy"
                                                            : "Consider planning leaves carefully"
                                                    }
                                                </Alert>
                                                <Alert
                                                    severity={
                                                        attendanceStats?.attendancePercentage > 90 ? "success" :
                                                            attendanceStats?.attendancePercentage > 80 ? "info" :
                                                                "warning"
                                                    }
                                                    sx={{ mt: 2 }}
                                                >
                                                    Attendance rate: {attendanceStats?.attendancePercentage || 0}%
                                                </Alert>
                                                {employee.salary && employee.salary > 0 && (
                                                    <Alert
                                                        severity="info"
                                                        sx={{ mt: 2 }}
                                                    >
                                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                            <Typography variant="body2">
                                                                Monthly Salary: {formatCurrency(employee.salary)}
                                                            </Typography>
                                                        </Box>
                                                    </Alert>
                                                )}
                                            </CardContent>
                                        </Card>
                                    </Grid>
                                </Grid>
                            )}

                            {activeTab === 1 && <AllLeavesTab />}

                            {activeTab === 2 && (
                                <Card>
                                    <CardContent>
                                        <Typography variant="h6" sx={{ mb: 3 }}>
                                            Attendance History - Current Month
                                        </Typography>
                                        {monthlyAttendance.length > 0 ? (
                                            <TableContainer>
                                                <Table>
                                                    <TableHead>
                                                        <TableRow>
                                                            <TableCell><strong>Date</strong></TableCell>
                                                            <TableCell><strong>Day</strong></TableCell>
                                                            <TableCell><strong>Status</strong></TableCell>
                                                            <TableCell><strong>In Time</strong></TableCell>
                                                            <TableCell><strong>Out Time</strong></TableCell>
                                                            <TableCell><strong>Working Hours</strong></TableCell>
                                                            <TableCell><strong>Salary Impact</strong></TableCell>
                                                        </TableRow>
                                                    </TableHead>
                                                    <TableBody>
                                                        {monthlyAttendance.map((day, index) => {
                                                            const daySalary = calculateDailyRate();
                                                            const isAbsent = day.status?.toLowerCase() === 'absent';

                                                            return (
                                                                <TableRow key={index} hover>
                                                                    <TableCell>{day.date}</TableCell>
                                                                    <TableCell>
                                                                        {new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' })}
                                                                    </TableCell>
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
                                                                    <TableCell>
                                                                        {isAbsent ? (
                                                                            <Typography variant="body2" color="error" fontWeight={500}>
                                                                                -{formatCurrency(daySalary)}
                                                                            </Typography>
                                                                        ) : (
                                                                            <Typography variant="body2" color="text.secondary">
                                                                                {formatCurrency(daySalary)}
                                                                            </Typography>
                                                                        )}
                                                                    </TableCell>
                                                                </TableRow>
                                                            );
                                                        })}
                                                    </TableBody>
                                                </Table>
                                            </TableContainer>
                                        ) : (
                                            <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
                                                No attendance data available for current month
                                            </Typography>
                                        )}
                                    </CardContent>
                                </Card>
                            )}
                        </Box>
                    </Paper>
                </Box>
            </Container>
        </Box>
    );
}