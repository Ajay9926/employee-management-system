'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import {
    Box,
    TextField,
    Button,
    Paper,
    Typography,
    Alert,
    MenuItem,
    Grid,
    FormControl,
    InputLabel,
    Select,
    IconButton,
    InputAdornment,
    Container,
    Autocomplete,
    CircularProgress,
} from '@mui/material';
import { ArrowBack, PersonSearch } from '@mui/icons-material';
import { DEPARTMENTS, COMPANIES, SUB_ROLES, DEMO_USERS } from '@/utils/constants';
import { getCurrentUser } from '@/utils/auth';

export default function EditEmployee() {
    const router = useRouter();
    const params = useParams();
    const [user, setUser] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        department: '',
        company: '',
        subRole: '',
        salary: '',
        teamLead: '',
        teamLeadName: ''
    });
    const [errors, setErrors] = useState({});
    const [success, setSuccess] = useState(false);
    const [loading, setLoading] = useState(false);
    const [loadingPage, setLoadingPage] = useState(true);
    const [teamLeads, setTeamLeads] = useState([]);
    const [showTeamLeadField, setShowTeamLeadField] = useState(false);
    const [employee, setEmployee] = useState(null);

    useEffect(() => {
        const currentUser = getCurrentUser();
        if (!currentUser || currentUser.role !== 'hr') {
            router.push('/login');
        } else {
            setUser(currentUser);
            loadEmployeeData();
        }
    }, [router]);

    const loadEmployeeData = () => {
        setLoadingPage(true);
        const employeeId = params.id;

        let foundEmployee = DEMO_USERS.find(emp => emp.id === employeeId);

        if (!foundEmployee) {
            const addedEmployees = JSON.parse(localStorage.getItem('employees') || '[]');
            foundEmployee = addedEmployees.find(emp => emp.id === employeeId);
        }

        if (!foundEmployee) {
            router.push('/hr/view-employees');
            return;
        }

        if (['emp_001', 'emp_002'].includes(employeeId)) {
            alert('Cannot edit demo users!');
            router.push('/hr/view-employees');
            return;
        }

        setEmployee(foundEmployee);
        setFormData({
            name: foundEmployee.name,
            email: foundEmployee.email,
            department: foundEmployee.department,
            company: foundEmployee.company,
            subRole: foundEmployee.subRole,
            salary: foundEmployee.salary || '',
            teamLead: foundEmployee.teamLead || '',
            teamLeadName: foundEmployee.teamLeadName || ''
        });

        loadTeamLeads();
        setLoadingPage(false);
    };

    const loadTeamLeads = () => {
        const addedEmployees = JSON.parse(localStorage.getItem('employees') || '[]');
        const allEmployees = [...DEMO_USERS, ...addedEmployees];

        const leads = allEmployees.filter(emp =>
            emp.role === 'employee' &&
            (emp.subRole === 'Team Lead' || emp.isTeamLead === true) &&
            emp.id !== params.id 
        ).map(lead => ({
            id: lead.id,
            name: lead.name,
            email: lead.email,
            department: lead.department
        }));

        setTeamLeads(leads);
    };

    useEffect(() => {
        if (formData.subRole === 'Team Lead') {
            setShowTeamLeadField(false);
            setFormData(prev => ({
                ...prev,
                teamLead: '',
                teamLeadName: ''
            }));
        } else {
            setShowTeamLeadField(true);
        }
    }, [formData.subRole]);

    const validateForm = () => {
        const newErrors = {};

        if (!formData.name.trim()) newErrors.name = 'Name is required';
        if (!formData.email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Email is invalid';
        }
        if (!formData.department) newErrors.department = 'Department is required';
        if (!formData.company) newErrors.company = 'Company is required';
        if (!formData.subRole) newErrors.subRole = 'Designation is required';
        if (!formData.salary || formData.salary <= 0) {
            newErrors.salary = 'Valid salary is required';
        }

        if (showTeamLeadField && !formData.teamLead) {
            newErrors.teamLead = 'Team Lead is required';
        }

        return newErrors;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const validationErrors = validateForm();

        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        setLoading(true);

        try {
            const updatedEmployee = {
                ...employee,
                name: formData.name,
                email: formData.email,
                department: formData.department,
                company: formData.company,
                subRole: formData.subRole,
                salary: parseFloat(formData.salary),
                teamLead: formData.subRole === 'Team Lead' ? null : formData.teamLead,
                teamLeadName: formData.subRole === 'Team Lead' ? null : formData.teamLeadName,
                isTeamLead: formData.subRole === 'Team Lead',
            };

            const addedEmployees = JSON.parse(localStorage.getItem('employees') || '[]');
            const updatedEmployees = addedEmployees.map(emp =>
                emp.id === employee.id ? updatedEmployee : emp
            );
            localStorage.setItem('employees', JSON.stringify(updatedEmployees));

            setSuccess(true);
            setErrors({});

            setTimeout(() => {
                router.push('/hr/view-employees');
            }, 2000);

        } catch (error) {
            setErrors({ submit: 'Failed to update employee. Please try again.' });
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    const handleTeamLeadSelect = (event, value) => {
        setFormData(prev => ({
            ...prev,
            teamLead: value ? value.id : '',
            teamLeadName: value ? value.name : ''
        }));
    };

    if (loadingPage) {
        return (
            <Box sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: '100vh'
            }}>
                <CircularProgress />
            </Box>
        );
    }

    if (!employee) {
        return null;
    }

    return (
        <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
            <Container maxWidth="md">
                <Paper sx={{ p: 4, borderRadius: 2, boxShadow: 3, mt: 4 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                        <IconButton onClick={() => router.push('/hr/view-employees')}>
                            <ArrowBack />
                        </IconButton>
                        <Typography variant="h5" color="primary">
                            Edit Employee
                        </Typography>
                    </Box>

                    {success && (
                        <Alert severity="success" sx={{ mb: 3 }}>
                            Employee updated successfully! Redirecting...
                        </Alert>
                    )}

                    {errors.submit && (
                        <Alert severity="error" sx={{ mb: 3 }}>
                            {errors.submit}
                        </Alert>
                    )}

                    <Box component="form" onSubmit={handleSubmit}>
                        <Grid container spacing={3}>
                            <Grid item xs={12}>
                                <Typography variant="h6" sx={{ mb: 2, color: 'primary.main' }}>
                                    Basic Information
                                </Typography>
                            </Grid>

                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth
                                    label="Full Name"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    error={!!errors.name}
                                    helperText={errors.name}
                                    required
                                />
                            </Grid>

                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth
                                    label="Email Address"
                                    name="email"
                                    type="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    error={!!errors.email}
                                    helperText={errors.email}
                                    required
                                />
                            </Grid>

                            <Grid item xs={12}>
                                <Typography variant="h6" sx={{ mb: 2, color: 'primary.main', mt: 2 }}>
                                    Job Details
                                </Typography>
                            </Grid>

                            <Grid item xs={12} md={6}>
                                <FormControl fullWidth error={!!errors.department} required>
                                    <InputLabel>Department</InputLabel>
                                    <Select
                                        name="department"
                                        value={formData.department}
                                        onChange={handleChange}
                                        label="Department"
                                    >
                                        <MenuItem value="">
                                            <em>Select Department</em>
                                        </MenuItem>
                                        {DEPARTMENTS.map((dept) => (
                                            <MenuItem key={dept} value={dept}>
                                                {dept}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                    {errors.department && (
                                        <Typography variant="caption" color="error">
                                            {errors.department}
                                        </Typography>
                                    )}
                                </FormControl>
                            </Grid>

                            <Grid item xs={12} md={6}>
                                <FormControl fullWidth error={!!errors.company} required>
                                    <InputLabel>Company</InputLabel>
                                    <Select
                                        name="company"
                                        value={formData.company}
                                        onChange={handleChange}
                                        label="Company"
                                    >
                                        {COMPANIES.map((company) => (
                                            <MenuItem key={company} value={company}>
                                                {company}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                    {errors.company && (
                                        <Typography variant="caption" color="error">
                                            {errors.company}
                                        </Typography>
                                    )}
                                </FormControl>
                            </Grid>

                            <Grid item xs={12} md={6}>
                                <FormControl fullWidth error={!!errors.subRole} required>
                                    <InputLabel>Designation</InputLabel>
                                    <Select
                                        name="subRole"
                                        value={formData.subRole}
                                        onChange={handleChange}
                                        label="Designation"
                                    >
                                        <MenuItem value="">
                                            <em>Select Designation</em>
                                        </MenuItem>
                                        {SUB_ROLES.map((role) => (
                                            <MenuItem key={role} value={role}>
                                                {role}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                    {errors.subRole && (
                                        <Typography variant="caption" color="error">
                                            {errors.subRole}
                                        </Typography>
                                    )}
                                </FormControl>
                            </Grid>

                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth
                                    label="Monthly Salary"
                                    name="salary"
                                    type="number"
                                    value={formData.salary}
                                    onChange={handleChange}
                                    error={!!errors.salary}
                                    helperText={errors.salary}
                                    required
                                    InputProps={{
                                        startAdornment: (
                                            <InputAdornment position="start">₹</InputAdornment>
                                        ),
                                    }}
                                    inputProps={{
                                        min: 0,
                                        step: 1000
                                    }}
                                />
                            </Grid>

                            {showTeamLeadField && (
                                <Grid item xs={12} md={6}>
                                    <FormControl fullWidth error={!!errors.teamLead} required>
                                        <Autocomplete
                                            options={teamLeads}
                                            getOptionLabel={(option) => `${option.name} (${option.department})`}
                                            value={teamLeads.find(lead => lead.id === formData.teamLead) || null}
                                            onChange={handleTeamLeadSelect}
                                            renderInput={(params) => (
                                                <TextField
                                                    {...params}
                                                    label="Team Lead"
                                                    error={!!errors.teamLead}
                                                    helperText={errors.teamLead}
                                                    InputProps={{
                                                        ...params.InputProps,
                                                        startAdornment: (
                                                            <>
                                                                <PersonSearch sx={{ ml: 1, color: 'text.secondary' }} />
                                                                {params.InputProps.startAdornment}
                                                            </>
                                                        )
                                                    }}
                                                />
                                            )}
                                            renderOption={(props, option) => (
                                                <li {...props}>
                                                    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                                        <Typography variant="body1">{option.name}</Typography>
                                                        <Typography variant="caption" color="text.secondary">
                                                            {option.email} • {option.department}
                                                        </Typography>
                                                    </Box>
                                                </li>
                                            )}
                                            isOptionEqualToValue={(option, value) => option.id === value.id}
                                        />
                                        {formData.teamLeadName && (
                                            <Typography variant="caption" color="primary" sx={{ mt: 1, display: 'block' }}>
                                                Selected: {formData.teamLeadName}
                                            </Typography>
                                        )}
                                    </FormControl>
                                </Grid>
                            )}

                            {formData.subRole === 'Team Lead' && (
                                <Grid item xs={12}>
                                    <Alert severity="info" sx={{ mt: 1 }}>
                                        <Typography variant="body2">
                                            As a Team Lead, you won't be assigned to any other Team Lead.
                                        </Typography>
                                    </Alert>
                                </Grid>
                            )}

                            <Grid item xs={12} sx={{ mt: 2 }}>
                                <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                                    <Button
                                        variant="outlined"
                                        onClick={() => router.push('/hr/view-employees')}
                                        disabled={loading}
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        type="submit"
                                        variant="contained"
                                        size="large"
                                        disabled={loading}
                                        sx={{ minWidth: 120 }}
                                    >
                                        {loading ? 'Updating...' : 'Update Employee'}
                                    </Button>
                                </Box>
                            </Grid>
                        </Grid>
                    </Box>
                </Paper>
            </Container>
        </Box>
    );
}