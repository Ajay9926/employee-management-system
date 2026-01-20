'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
    Container,
    Box,
    Typography,
    Paper,
    Chip,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TablePagination,
    TextField,
    InputAdornment,
    Grid,
    MenuItem,
    FormControl,
    InputLabel,
    Select,
    IconButton,
    Avatar,
    Tooltip,
} from '@mui/material';
import {
    Search,
    FilterList,
    Edit,
    Delete,
    Visibility,
    Email,
    Business,
    Engineering,
    SupervisorAccount,
    AttachMoney,
} from '@mui/icons-material';
import HRHeader from '@/components/Layout/HRHeader';
import { getCurrentUser } from '@/utils/auth';
import { DEMO_USERS } from '@/utils/constants';

export default function ViewEmployees() {
    const router = useRouter();
    const [user, setUser] = useState(null);
    const [employees, setEmployees] = useState([]);
    const [filteredEmployees, setFilteredEmployees] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterRole, setFilterRole] = useState('all');
    const [filterDepartment, setFilterDepartment] = useState('all');

    useEffect(() => {
        const currentUser = getCurrentUser();
        if (!currentUser || (currentUser.role !== 'hr' && currentUser.role !== 'owner')) {
            router.push('/login');
        } else {
            setUser(currentUser);
            loadEmployees();
        }
    }, [router]);

    const loadEmployees = () => {
        const addedEmployees = JSON.parse(localStorage.getItem('employees') || '[]');
        const allEmployees = [...DEMO_USERS, ...addedEmployees];
        setEmployees(allEmployees);
        setFilteredEmployees(allEmployees);
    };

    useEffect(() => {
        let result = employees;

        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            result = result.filter(emp =>
                emp.name.toLowerCase().includes(term) ||
                emp.email.toLowerCase().includes(term) ||
                emp.department.toLowerCase().includes(term) ||
                emp.company.toLowerCase().includes(term) ||
                (emp.subRole && emp.subRole.toLowerCase().includes(term)) ||
                (emp.teamLeadName && emp.teamLeadName.toLowerCase().includes(term))
            );
        }

        if (filterRole !== 'all') {
            result = result.filter(emp => emp.role === filterRole);
        }

        if (filterDepartment !== 'all') {
            result = result.filter(emp => emp.department === filterDepartment);
        }

        setFilteredEmployees(result);
        setPage(0);
    }, [searchTerm, filterRole, filterDepartment, employees]);

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    const getRoleColor = (role) => {
        switch (role) {
            case 'owner': return 'secondary';
            case 'hr': return 'warning';
            case 'employee': return 'success';
            default: return 'default';
        }
    };

    const getRoleLabel = (role) => {
        switch (role) {
            case 'owner': return 'Admin';
            case 'hr': return 'HR';
            case 'employee': return 'Employee';
            default: return role;
        }
    };

    const getTeamLeadName = (employee) => {
        if (!employee.teamLead) return '-';

        const demoLead = DEMO_USERS.find(user => user.id === employee.teamLead);
        if (demoLead) return demoLead.name;

        const addedEmployees = JSON.parse(localStorage.getItem('employees') || '[]');
        const addedLead = addedEmployees.find(emp => emp.id === employee.teamLead);
        if (addedLead) return addedLead.name;

        return employee.teamLeadName || '-';
    };

    const handleView = (id) => {
        if (user?.role === 'owner') {
            router.push(`/admin/detail-view/${id}`);
        } else if (user?.role === 'hr') {
            router.push(`/hr/detail-view/${id}`);
        } else {
            router.push(`/admin/employee-details/${id}`);
        }
    };

    const handleEdit = (id) => {
        router.push(`/hr/edit-employee/${id}`);
    };

    const handleDelete = (id) => {
        if (id.startsWith('admin_') || id.startsWith('hr_') || id === 'emp_001' || id === 'emp_002') {
            alert('Cannot delete demo users!');
            return;
        }

        const employee = employees.find(emp => emp.id === id);
        if (employee && (employee.subRole === 'Team Lead' || employee.isTeamLead)) {
            const teamMembers = employees.filter(emp => emp.teamLead === id);
            if (teamMembers.length > 0) {
                alert(`Cannot delete Team Lead ${employee.name}. Reassign ${teamMembers.length} team member(s) first.`);
                return;
            }
        }

        if (window.confirm('Are you sure you want to delete this employee?')) {
            const addedEmployees = JSON.parse(localStorage.getItem('employees') || '[]');
            const updatedEmployees = addedEmployees.filter(emp => emp.id !== id);
            localStorage.setItem('employees', JSON.stringify(updatedEmployees));
            loadEmployees();
        }
    };

    const isAdmin = user?.role === 'owner';
    const departments = ['all', ...new Set(employees.map(emp => emp.department))];

    if (!user) return null;

    return (
        <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
            <HRHeader
                title="Employee Directory"
                subtitle="View and manage all employees"
                showBackButton={true}
                showAddButton={!isAdmin}
                backUrl={isAdmin ? "/admin/dashboard" : "/hr/dashboard"}
            />

            <Container maxWidth="lg">
                {/* Filters */}
                <Paper sx={{ p: 3, mb: 4 }}>
                    <Typography variant="h6" sx={{ mb: 3 }}>
                        <FilterList sx={{ verticalAlign: 'middle', mr: 1 }} />
                        Filter Employees
                    </Typography>
                    <Grid container spacing={3}>
                        <Grid item xs={12} md={4}>
                            <TextField
                                fullWidth
                                placeholder="Search by name, email, department, team lead..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <Search />
                                        </InputAdornment>
                                    ),
                                }}
                            />
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <FormControl fullWidth>
                                <InputLabel>Role</InputLabel>
                                <Select
                                    value={filterRole}
                                    onChange={(e) => setFilterRole(e.target.value)}
                                    label="Role"
                                >
                                    <MenuItem value="all">All Roles</MenuItem>
                                    <MenuItem value="owner">Admin</MenuItem>
                                    <MenuItem value="hr">HR</MenuItem>
                                    <MenuItem value="employee">Employee</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <FormControl fullWidth>
                                <InputLabel>Department</InputLabel>
                                <Select
                                    value={filterDepartment}
                                    onChange={(e) => setFilterDepartment(e.target.value)}
                                    label="Department"
                                >
                                    <MenuItem value="all">All Departments</MenuItem>
                                    {departments
                                        .filter(dept => dept !== 'all')
                                        .map((dept) => (
                                            <MenuItem key={dept} value={dept}>
                                                {dept}
                                            </MenuItem>
                                        ))}
                                </Select>
                            </FormControl>
                        </Grid>
                    </Grid>
                </Paper>

                {/* Employees Table */}
                <Paper sx={{ width: '100%', overflow: 'hidden', mb: 4 }}>
                    <TableContainer sx={{ maxHeight: 600 }}>
                        <Table stickyHeader>
                            <TableHead>
                                <TableRow>
                                    <TableCell><strong>Employee</strong></TableCell>
                                    <TableCell><strong>Role</strong></TableCell>
                                    <TableCell><strong>Department</strong></TableCell>
                                    <TableCell><strong>Designation</strong></TableCell>
                                    <TableCell><strong>Salary</strong></TableCell> {/* Added Salary column */}
                                    <TableCell><strong>Team Lead</strong></TableCell>
                                    <TableCell><strong>Actions</strong></TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {filteredEmployees
                                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                                    .map((employee) => (
                                        <TableRow
                                            key={employee.id}
                                            hover
                                            sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                                        >
                                            <TableCell>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                    <Avatar sx={{ bgcolor: 'secondary.light' }}>
                                                        {employee.name.charAt(0)}
                                                    </Avatar>
                                                    <Box>
                                                        <Typography variant="body1" fontWeight={500}>
                                                            {employee.name}
                                                            {(employee.subRole === 'Team Lead' || employee.isTeamLead) && (
                                                                <Chip
                                                                    label="Team Lead"
                                                                    size="small"
                                                                    color="primary"
                                                                    sx={{ ml: 1, fontSize: '0.7rem' }}
                                                                />
                                                            )}
                                                        </Typography>
                                                        <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                            <Email fontSize="small" /> {employee.email}
                                                        </Typography>
                                                    </Box>
                                                </Box>
                                            </TableCell>
                                            <TableCell>
                                                <Chip
                                                    label={getRoleLabel(employee.role)}
                                                    color={getRoleColor(employee.role)}
                                                    size="small"
                                                />
                                            </TableCell>
                                            <TableCell>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                    <Engineering fontSize="small" />
                                                    {employee.department}
                                                </Box>
                                            </TableCell>
                                            <TableCell>
                                                {employee.subRole ? (
                                                    <Chip
                                                        label={employee.subRole}
                                                        size="small"
                                                        variant="outlined"
                                                        color={employee.subRole === 'Team Lead' ? 'primary' : 'default'}
                                                    />
                                                ) : (
                                                    <Typography variant="body2" color="text.secondary">
                                                        -
                                                    </Typography>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                    <AttachMoney fontSize="small" color="success" />
                                                    <Typography variant="body2" fontWeight={500}>
                                                        {employee.salary ? `₹${employee.salary.toLocaleString()}` : 'N/A'}
                                                    </Typography>
                                                </Box>
                                            </TableCell>
                                            <TableCell>
                                                {employee.teamLead ? (
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                        <SupervisorAccount fontSize="small" color="action" />
                                                        <Typography variant="body2">
                                                            {getTeamLeadName(employee)}
                                                        </Typography>
                                                    </Box>
                                                ) : (
                                                    <Typography variant="body2" color="text.secondary">
                                                        {(employee.subRole === 'Team Lead' || employee.isTeamLead) ? 'No Lead' : '-'}
                                                    </Typography>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                <Box sx={{ display: 'flex', gap: 1 }}>
                                                    <Tooltip title="View Details">
                                                        <IconButton
                                                            size="small"
                                                            color="info"
                                                            onClick={() => handleView(employee.id)}
                                                        >
                                                            <Visibility fontSize="small" />
                                                        </IconButton>
                                                    </Tooltip>

                                                    {!isAdmin && (
                                                        employee.id.startsWith('emp_') &&
                                                            !['emp_001', 'emp_002'].includes(employee.id) ? (
                                                            <Tooltip title="Edit">
                                                                <IconButton
                                                                    size="small"
                                                                    color="primary"
                                                                    onClick={() => handleEdit(employee.id)}
                                                                >
                                                                    <Edit fontSize="small" />
                                                                </IconButton>
                                                            </Tooltip>
                                                        ) : (
                                                            <Tooltip title="Cannot edit demo user">
                                                                <span>
                                                                    <IconButton
                                                                        size="small"
                                                                        disabled
                                                                    >
                                                                        <Edit fontSize="small" />
                                                                    </IconButton>
                                                                </span>
                                                            </Tooltip>
                                                        ))}

                                                    {!isAdmin && (
                                                        employee.id.startsWith('emp_') &&
                                                            !['emp_001', 'emp_002'].includes(employee.id) ? (
                                                            <Tooltip title="Delete">
                                                                <IconButton
                                                                    size="small"
                                                                    color="error"
                                                                    onClick={() => handleDelete(employee.id)}
                                                                >
                                                                    <Delete fontSize="small" />
                                                                </IconButton>
                                                            </Tooltip>
                                                        ) : (
                                                            <Tooltip title="Cannot delete demo user">
                                                                <span>
                                                                    <IconButton
                                                                        size="small"
                                                                        disabled
                                                                    >
                                                                        <Delete fontSize="small" />
                                                                    </IconButton>
                                                                </span>
                                                            </Tooltip>
                                                        ))}
                                                </Box>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                            </TableBody>
                        </Table>
                    </TableContainer>

                    <TablePagination
                        rowsPerPageOptions={[5, 10, 25]}
                        component="div"
                        count={filteredEmployees.length}
                        rowsPerPage={rowsPerPage}
                        page={page}
                        onPageChange={handleChangePage}
                        onRowsPerPageChange={handleChangeRowsPerPage}
                    />
                </Paper>
            </Container>
        </Box>
    );
}