'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
    Container,
    Box,
    Typography,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Chip,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
    TextField,
    Alert,
    IconButton,
    Tooltip,
    CircularProgress,
    Avatar,
    Stack,
    Grid,
    Card,
    CardContent,
    Divider,
    MenuItem,
    Select,
    FormControl,
    InputLabel,
} from '@mui/material';
import {
    CheckCircle,
    Cancel,
    Visibility,
    ArrowBack,
    AccessTime,
    Person,
    Work,
    CalendarMonth,
    Description,
    FilterList,
    Refresh,
    ForwardToInbox,
} from '@mui/icons-material';
import HRHeader from '@/components/Layout/HRHeader';
import { getCurrentUser } from '@/utils/auth';
import {
    updateLeaveStatus,
    LEAVE_STATUS,
    getLeaveTypeLabel,
    getEmployeeById,
    getLeaveStatusLabel,
    getLeaveStatusColor
} from '@/utils/leave';
import { DEMO_USERS } from '@/utils/constants';

export default function ManageLeaves() {
    const router = useRouter();
    const [user, setUser] = useState(null);
    const [pendingLeaves, setPendingLeaves] = useState([]);
    const [filteredLeaves, setFilteredLeaves] = useState([]);
    const [selectedLeave, setSelectedLeave] = useState(null);
    const [approveDialogOpen, setApproveDialogOpen] = useState(false);
    const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
    const [viewDialogOpen, setViewDialogOpen] = useState(false);
    const [remarks, setRemarks] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [departmentFilter, setDepartmentFilter] = useState('all');
    const [leaveTypeFilter, setLeaveTypeFilter] = useState('all');

    const getAllLeavesFromStorage = () => {
        try {
            if (typeof window !== 'undefined') {
                const leaves = JSON.parse(localStorage.getItem('leaves') || '{}');
                const allLeaves = [];

                Object.keys(leaves).forEach(employeeId => {
                    if (leaves[employeeId] && Array.isArray(leaves[employeeId])) {
                        leaves[employeeId].forEach(leave => {
                            allLeaves.push({
                                ...leave,
                                employeeId: employeeId
                            });
                        });
                    }
                });
                return allLeaves;
            }
            return [];
        } catch (error) {
            console.error('Error getting leaves:', error);
            return [];
        }
    };

    const getPendingLeavesForHR = () => {
        const allLeaves = getAllLeavesFromStorage();
        const currentUser = getCurrentUser();

        return allLeaves.filter(leave => {
            if (leave.status !== LEAVE_STATUS.PENDING) return false;

            if (leave.employeeId === currentUser?.id) return false;

            return true;
        });
    };

    const getEmployeeByIdLocal = (employeeId) => {
        const demoUser = DEMO_USERS.find(u => u.id === employeeId);
        if (demoUser) return demoUser;

        if (typeof window !== 'undefined') {
            const addedEmployees = JSON.parse(localStorage.getItem('employees') || '[]');
            const addedUser = addedEmployees.find(emp => emp.id === employeeId);
            if (addedUser) return addedUser;
        }

        return null;
    };

    const getEmployeeDepartment = (employeeId) => {
        const employee = getEmployeeByIdLocal(employeeId);
        return employee ? employee.department : 'Unknown';
    };

    useEffect(() => {
        const currentUser = getCurrentUser();
        if (!currentUser || currentUser.role !== 'hr') {
            router.push('/login');
        } else {
            setUser(currentUser);
            loadPendingLeaves();
        }
    }, [router]);

    const loadPendingLeaves = () => {
        setLoading(true);
        try {
            const leaves = getPendingLeavesForHR();
            setPendingLeaves(leaves);
            setFilteredLeaves(leaves);
        } catch (error) {
            setErrorMessage('Failed to load leave requests');
            console.error('Error loading leaves:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (pendingLeaves.length > 0) {
            let filtered = pendingLeaves;

            if (departmentFilter !== 'all') {
                filtered = filtered.filter(leave =>
                    getEmployeeDepartment(leave.employeeId) === departmentFilter
                );
            }

            if (leaveTypeFilter !== 'all') {
                filtered = filtered.filter(leave => leave.type === leaveTypeFilter);
            }

            setFilteredLeaves(filtered);
        }
    }, [departmentFilter, leaveTypeFilter, pendingLeaves]);

    const handleApproveClick = (leave) => {
        setSelectedLeave(leave);
        setApproveDialogOpen(true);
    };

    const handleRejectClick = (leave) => {
        setSelectedLeave(leave);
        setRejectDialogOpen(true);
    };

    const handleViewClick = (leave) => {
        setSelectedLeave(leave);
        setViewDialogOpen(true);
    };


    const handleApproveLeave = () => {
        if (!selectedLeave || !user) return;

        try {
            const result = updateLeaveStatus(
                user.id,
                selectedLeave.id,
                LEAVE_STATUS.HR_APPROVED,
                remarks,
                user  
            );

            if (result.success) {
                const employee = getEmployeeByIdLocal(selectedLeave.employeeId);
                const message = employee && employee.teamLead
                    ? 'Leave approved! Sent to Team Lead for approval.'
                    : 'Leave approved! Sent to Admin for final approval.';

                setSuccessMessage(message);
                setApproveDialogOpen(false);
                setRemarks('');
                loadPendingLeaves();

                setTimeout(() => {
                    setSuccessMessage('');
                }, 3000);
            } else {
                setErrorMessage(result.message || 'Failed to approve leave');
            }
        } catch (error) {
            setErrorMessage('An error occurred while approving the leave');
            console.error('Error approving leave:', error);
        }
    };

    const handleRejectLeave = () => {
        if (!selectedLeave || !user) return;

        try {
            const result = updateLeaveStatus(
                user.id,
                selectedLeave.id,
                LEAVE_STATUS.HR_REJECTED,
                remarks,
                user
            );

            if (result.success) {
                setSuccessMessage('Leave rejected successfully!');
                setRejectDialogOpen(false);
                setRemarks('');
                loadPendingLeaves();

                setTimeout(() => {
                    setSuccessMessage('');
                }, 3000);
            } else {
                setErrorMessage(result.message || 'Failed to reject leave');
            }
        } catch (error) {
            setErrorMessage('An error occurred while rejecting the leave');
            console.error('Error rejecting leave:', error);
        }
    };

    const getEmployeeName = (employeeId) => {
        const employee = getEmployeeByIdLocal(employeeId);
        return employee ? employee.name : 'Unknown Employee';
    };

    const getEmployeeEmail = (employeeId) => {
        const employee = getEmployeeByIdLocal(employeeId);
        return employee ? employee.email : 'N/A';
    };

    const getEmployeeTeamLead = (employeeId) => {
        const employee = getEmployeeByIdLocal(employeeId);
        if (!employee || !employee.teamLead) return 'No Team Lead';

        const teamLead = getEmployeeByIdLocal(employee.teamLead);
        return teamLead ? teamLead.name : 'Unknown Team Lead';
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

    const getDepartmentOptions = () => {
        const departments = new Set();
        pendingLeaves.forEach(leave => {
            departments.add(getEmployeeDepartment(leave.employeeId));
        });
        return Array.from(departments);
    };

    const getLeaveTypeOptions = () => {
        const types = new Set();
        pendingLeaves.forEach(leave => {
            types.add(leave.type);
        });
        return Array.from(types);
    };

    const getStatusInfo = (leave) => {
        switch (leave.status) {
            case LEAVE_STATUS.PENDING:
                return {
                    text: 'Waiting for HR Approval',
                    color: 'warning',
                    icon: <AccessTime />
                };
            case LEAVE_STATUS.HR_APPROVED:
                const employee = getEmployeeByIdLocal(leave.employeeId);
                return {
                    text: employee && employee.teamLead
                        ? 'Sent to Team Lead'
                        : 'Sent to Admin',
                    color: 'info',
                    icon: <ForwardToInbox />
                };
            case LEAVE_STATUS.HR_REJECTED:
                return {
                    text: 'Rejected by HR',
                    color: 'error',
                    icon: <Cancel />
                };
            case LEAVE_STATUS.TL_APPROVED:
                return {
                    text: 'Team Lead Approved',
                    color: 'success',
                    icon: <CheckCircle />
                };
            case LEAVE_STATUS.TL_REJECTED:
                return {
                    text: 'Rejected by Team Lead',
                    color: 'error',
                    icon: <Cancel />
                };
            default:
                return {
                    text: getLeaveStatusLabel(leave),
                    color: getLeaveStatusColor(leave.status),
                    icon: null
                };
        }
    };

    if (!user) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <>
            <HRHeader
                title="Manage Leave Requests"
                subtitle="Review and approve employee leave applications"
                showBackButton={true}
                showAddButton={false}
            />
            <Container sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>

                {/* Success and Error Messages */}
                {successMessage && (
                    <Alert severity="success" sx={{ mb: 3 }} onClose={() => setSuccessMessage('')}>
                        {successMessage}
                    </Alert>
                )}
                {errorMessage && (
                    <Alert severity="error" sx={{ mb: 3 }} onClose={() => setErrorMessage('')}>
                        {errorMessage}
                    </Alert>
                )}

                {/* Instructions */}
                <Alert severity="info" sx={{ mb: 3 }}>
                    <Typography variant="body2">
                        <strong>Workflow:</strong> Employee → HR Approval → Team Lead Approval → Final
                    </Typography>
                    <Typography variant="caption" sx={{ display: 'block', mt: 0.5 }}>
                        You can approve leaves to send them to Team Lead, or reject them directly.
                    </Typography>
                </Alert>

                {/* Filters Section */}
                <Paper sx={{ p: 3, mb: 4 }}>
                    <Grid container spacing={2} alignItems="center">
                        <Grid item xs={12} md={3}>
                            <FormControl fullWidth size="small">
                                <InputLabel>Department</InputLabel>
                                <Select
                                    value={departmentFilter}
                                    label="Department"
                                    onChange={(e) => setDepartmentFilter(e.target.value)}
                                    startAdornment={<FilterList fontSize="small" sx={{ mr: 1, opacity: 0.7 }} />}
                                >
                                    <MenuItem value="all">All Departments</MenuItem>
                                    {getDepartmentOptions().map(dept => (
                                        <MenuItem key={dept} value={dept}>{dept}</MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid item xs={12} md={3}>
                            <FormControl fullWidth size="small">
                                <InputLabel>Leave Type</InputLabel>
                                <Select
                                    value={leaveTypeFilter}
                                    label="Leave Type"
                                    onChange={(e) => setLeaveTypeFilter(e.target.value)}
                                >
                                    <MenuItem value="all">All Types</MenuItem>
                                    {getLeaveTypeOptions().map(type => (
                                        <MenuItem key={type} value={type}>
                                            {getLeaveTypeLabel(type)}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid item xs={12} md={6} sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                            <Button
                                startIcon={<Refresh />}
                                onClick={loadPendingLeaves}
                                variant="outlined"
                            >
                                Refresh
                            </Button>
                            <Button
                                startIcon={<ArrowBack />}
                                onClick={() => router.push('/hr/dashboard')}
                                variant="outlined"
                            >
                                Back to Dashboard
                            </Button>
                        </Grid>
                    </Grid>
                </Paper>

                {/* Stats Cards */}
                <Grid container spacing={3} sx={{ mb: 4 }}>
                    <Grid item xs={12} sm={6} md={3}>
                        <Card>
                            <CardContent>
                                <Stack direction="row" alignItems="center" spacing={2}>
                                    <Avatar sx={{ bgcolor: 'primary.main' }}>
                                        <AccessTime />
                                    </Avatar>
                                    <Box>
                                        <Typography variant="h6">
                                            {pendingLeaves.length}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            Pending Requests
                                        </Typography>
                                    </Box>
                                </Stack>
                            </CardContent>
                        </Card>
                    </Grid>

                    <Grid item xs={12} sm={6} md={3}>
                        <Card>
                            <CardContent>
                                <Stack direction="row" alignItems="center" spacing={2}>
                                    <Avatar sx={{ bgcolor: 'info.main' }}>
                                        <Work />
                                    </Avatar>
                                    <Box>
                                        <Typography variant="h6">
                                            {getDepartmentOptions().length}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            Departments
                                        </Typography>
                                    </Box>
                                </Stack>
                            </CardContent>
                        </Card>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                        <Card>
                            <CardContent>
                                <Stack direction="row" alignItems="center" spacing={2}>
                                    <Avatar sx={{ bgcolor: 'warning.main' }}>
                                        <Person />
                                    </Avatar>
                                    <Box>
                                        <Typography variant="h6">
                                            {new Set(pendingLeaves.map(l => l.employeeId)).size}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            Employees
                                        </Typography>
                                    </Box>
                                </Stack>
                            </CardContent>
                        </Card>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                        <Card>
                            <CardContent>
                                <Stack direction="row" alignItems="center" spacing={2}>
                                    <Avatar sx={{ bgcolor: 'success.main' }}>
                                        <CheckCircle />
                                    </Avatar>
                                    <Box>
                                        <Typography variant="h6">
                                            {pendingLeaves.filter(l => l.teamLeadId).length}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            Require Team Lead
                                        </Typography>
                                    </Box>
                                </Stack>
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>

                {/* Leaves Table */}
                <Paper sx={{ width: '100%', overflow: 'hidden' }}>
                    <TableContainer sx={{ maxHeight: 600 }}>
                        <Table stickyHeader>
                            <TableHead>
                                <TableRow>
                                    <TableCell>Employee</TableCell>
                                    <TableCell>Department</TableCell>
                                    <TableCell>Team Lead</TableCell>
                                    <TableCell>Leave Type</TableCell>
                                    <TableCell>Dates</TableCell>
                                    <TableCell>Duration</TableCell>
                                    <TableCell>Status</TableCell>
                                    <TableCell align="center">Actions</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {loading ? (
                                    <TableRow>
                                        <TableCell colSpan={8} align="center" sx={{ py: 8 }}>
                                            <CircularProgress />
                                            <Typography sx={{ mt: 2 }}>Loading leave requests...</Typography>
                                        </TableCell>
                                    </TableRow>
                                ) : filteredLeaves.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={8} align="center" sx={{ py: 8 }}>
                                            <Typography variant="h6" color="text.secondary">
                                                No pending leave requests
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                                                {pendingLeaves.length === 0
                                                    ? 'All leave requests have been processed'
                                                    : 'No requests match the selected filters'}
                                            </Typography>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredLeaves.map((leave) => {
                                        const statusInfo = getStatusInfo(leave);
                                        return (
                                            <TableRow key={leave.id} hover>
                                                <TableCell>
                                                    <Box>
                                                        <Typography variant="subtitle2">
                                                            {getEmployeeName(leave.employeeId)}
                                                        </Typography>
                                                        <Typography variant="body2" color="text.secondary">
                                                            {getEmployeeEmail(leave.employeeId)}
                                                        </Typography>
                                                    </Box>
                                                </TableCell>
                                                <TableCell>
                                                    <Chip
                                                        label={getEmployeeDepartment(leave.employeeId)}
                                                        size="small"
                                                        color="primary"
                                                        variant="outlined"
                                                    />
                                                </TableCell>
                                                <TableCell>
                                                    <Typography variant="body2">
                                                        {getEmployeeTeamLead(leave.employeeId)}
                                                    </Typography>
                                                </TableCell>
                                                <TableCell>
                                                    <Chip
                                                        label={getLeaveTypeLabel(leave.type)}
                                                        color={leave.type === 'casual' ? 'warning' : 'error'}
                                                        size="small"
                                                    />
                                                </TableCell>
                                                <TableCell>
                                                    <Typography variant="body2">
                                                        {formatDate(leave.startDate)}
                                                    </Typography>
                                                    <Typography variant="body2" color="text.secondary">
                                                        to {formatDate(leave.endDate)}
                                                    </Typography>
                                                </TableCell>
                                                <TableCell>
                                                    <Typography variant="body2">
                                                        {leave.days || leave.duration || '1'} day(s)
                                                    </Typography>
                                                </TableCell>
                                                <TableCell>
                                                    <Chip
                                                        icon={statusInfo.icon}
                                                        label={statusInfo.text}
                                                        color={statusInfo.color}
                                                        size="small"
                                                        variant="outlined"
                                                    />
                                                </TableCell>
                                                <TableCell align="center">
                                                    <Stack direction="row" spacing={1} justifyContent="center">
                                                        <Tooltip title="View Details">
                                                            <IconButton
                                                                size="small"
                                                                color="info"
                                                                onClick={() => handleViewClick(leave)}
                                                            >
                                                                <Visibility fontSize="small" />
                                                            </IconButton>
                                                        </Tooltip>
                                                        <Tooltip title="Approve & Send to Team Lead">
                                                            <IconButton
                                                                size="small"
                                                                color="success"
                                                                onClick={() => handleApproveClick(leave)}
                                                                disabled={leave.status !== LEAVE_STATUS.PENDING}
                                                            >
                                                                <CheckCircle fontSize="small" />
                                                            </IconButton>
                                                        </Tooltip>
                                                        <Tooltip title="Reject">
                                                            <IconButton
                                                                size="small"
                                                                color="error"
                                                                onClick={() => handleRejectClick(leave)}
                                                                disabled={leave.status !== LEAVE_STATUS.PENDING}
                                                            >
                                                                <Cancel fontSize="small" />
                                                            </IconButton>
                                                        </Tooltip>
                                                    </Stack>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Paper>

                {/* View Leave Details Dialog */}
                <Dialog
                    open={viewDialogOpen}
                    onClose={() => setViewDialogOpen(false)}
                    maxWidth="md"
                    fullWidth
                >
                    <DialogTitle>
                        <Stack direction="row" alignItems="center" spacing={2}>
                            <Visibility color="info" />
                            <Typography variant="h6">Leave Request Details</Typography>
                        </Stack>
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
                                                    Email
                                                </Typography>
                                                <Typography variant="body1">
                                                    {getEmployeeEmail(selectedLeave.employeeId)}
                                                </Typography>
                                            </Box>
                                            <Box>
                                                <Typography variant="caption" color="text.secondary">
                                                    Team Lead
                                                </Typography>
                                                <Typography variant="body1">
                                                    {getEmployeeTeamLead(selectedLeave.employeeId)}
                                                </Typography>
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
                                                    Leave Type
                                                </Typography>
                                                <Chip
                                                    label={getLeaveTypeLabel(selectedLeave.type)}
                                                    color={selectedLeave.type === 'casual' ? 'warning' : 'error'}
                                                    size="small"
                                                    sx={{ ml: 1 }}
                                                />
                                            </Box>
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
                                                    {selectedLeave.days || selectedLeave.duration || '1'} day(s)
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

                                {selectedLeave.approvalHistory && selectedLeave.approvalHistory.length > 0 && (
                                    <Grid item xs={12}>
                                        <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                            Approval History
                                        </Typography>
                                        <Stack spacing={1}>
                                            {selectedLeave.approvalHistory.map((history, index) => (
                                                <Card key={index} variant="outlined" sx={{ p: 2 }}>
                                                    <Typography variant="body2">
                                                        <strong>{history.action}</strong> by {history.byName} ({history.byRole})
                                                    </Typography>
                                                    <Typography variant="caption" color="text.secondary">
                                                        {new Date(history.timestamp).toLocaleString()}
                                                    </Typography>
                                                    {history.remarks && (
                                                        <Typography variant="body2" sx={{ mt: 1 }}>
                                                            📝 {history.remarks}
                                                        </Typography>
                                                    )}
                                                </Card>
                                            ))}
                                        </Stack>
                                    </Grid>
                                )}
                            </Grid>
                        )}
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setViewDialogOpen(false)}>Close</Button>
                        {selectedLeave?.status === LEAVE_STATUS.PENDING && (
                            <>
                                <Button
                                    variant="contained"
                                    color="success"
                                    startIcon={<CheckCircle />}
                                    onClick={() => {
                                        setViewDialogOpen(false);
                                        handleApproveClick(selectedLeave);
                                    }}
                                >
                                    Approve & Send to Team Lead
                                </Button>
                                <Button
                                    variant="outlined"
                                    color="error"
                                    startIcon={<Cancel />}
                                    onClick={() => {
                                        setViewDialogOpen(false);
                                        handleRejectClick(selectedLeave);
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
                        <Stack direction="row" alignItems="center" spacing={2}>
                            <CheckCircle color="success" />
                            <Typography variant="h6">Approve & Forward to Team Lead</Typography>
                        </Stack>
                    </DialogTitle>
                    <DialogContent>
                        {selectedLeave && (
                            <>
                                <DialogContentText paragraph sx={{ mb: 3 }}>
                                    You are about to approve the leave request from{' '}
                                    <strong>{getEmployeeName(selectedLeave.employeeId)}</strong> for{' '}
                                    <strong>{selectedLeave.days || selectedLeave.duration || '1'} day(s)</strong>.
                                </DialogContentText>

                                <Alert severity="info" sx={{ mb: 3 }}>
                                    <Typography variant="body2">
                                        This leave will be forwarded to <strong>{getEmployeeTeamLead(selectedLeave.employeeId)}</strong> for final approval.
                                    </Typography>
                                </Alert>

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
                                    placeholder="Add any comments or instructions for the Team Lead..."
                                />
                            </>
                        )}
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setApproveDialogOpen(false)}>Cancel</Button>
                        <Button
                            onClick={handleApproveLeave}
                            variant="contained"
                            color="success"
                            startIcon={<CheckCircle />}
                        >
                            Approve & Forward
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
                        <Stack direction="row" alignItems="center" spacing={2}>
                            <Cancel color="error" />
                            <Typography variant="h6">Reject Leave Request</Typography>
                        </Stack>
                    </DialogTitle>
                    <DialogContent>
                        {selectedLeave && (
                            <>
                                <DialogContentText paragraph sx={{ mb: 3 }}>
                                    You are about to reject the leave request from{' '}
                                    <strong>{getEmployeeName(selectedLeave.employeeId)}</strong>.
                                    This will directly reject the leave without Team Lead approval.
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
                            onClick={handleRejectLeave}
                            variant="contained"
                            color="error"
                            startIcon={<Cancel />}
                            disabled={!remarks}
                        >
                            Reject Leave
                        </Button>
                    </DialogActions>
                </Dialog>
            </Container>
        </>
    );
}