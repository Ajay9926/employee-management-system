'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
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
    Avatar,
    Autocomplete,
} from '@mui/material';
import { ArrowBack, Visibility, VisibilityOff, PersonSearch } from '@mui/icons-material';
import { DEPARTMENTS, COMPANIES, SUB_ROLES, DEMO_USERS } from '@/utils/constants';

export default function AddEmployee() {
    const router = useRouter();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        department: '',
        company: 'TechnoIT',
        subRole: '',
        salary: '',
        confirmPassword: '',
        teamLead: '',
        teamLeadName: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [errors, setErrors] = useState({});
    const [success, setSuccess] = useState(false);
    const [loading, setLoading] = useState(false);
    const [teamLeads, setTeamLeads] = useState([]);
    const [showTeamLeadField, setShowTeamLeadField] = useState(false);

    useEffect(() => {
        loadTeamLeads();
    }, []);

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

    const loadTeamLeads = () => {
        const addedEmployees = JSON.parse(localStorage.getItem('employees') || '[]');
        const allEmployees = [...DEMO_USERS, ...addedEmployees];

        const leads = allEmployees.filter(emp =>
            emp.role === 'employee' &&
            (emp.subRole === 'Team Lead' || emp.isTeamLead === true)
        ).map(lead => ({
            id: lead.id,
            name: lead.name,
            email: lead.email,
            department: lead.department
        }));

        setTeamLeads(leads);
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.name.trim()) newErrors.name = 'Name is required';
        if (!formData.email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Email is invalid';
        }
        if (!formData.password) {
            newErrors.password = 'Password is required';
        } else if (formData.password.length < 6) {
            newErrors.password = 'Password must be at least 6 characters';
        }
        if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match';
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

    const generateEmployeeId = () => {
        const existingEmployees = JSON.parse(localStorage.getItem('employees') || '[]');
        const demoEmployeeIds = DEMO_USERS
            .filter(user => user.role === 'employee')
            .map(user => user.id);

        let maxNum = 2;
        const allIds = [...demoEmployeeIds, ...existingEmployees.map(emp => emp.id)];

        allIds.forEach(id => {
            if (id.startsWith('emp_')) {
                const num = parseInt(id.split('_')[1]);
                if (num > maxNum) maxNum = num;
            }
        });

        const nextNum = maxNum + 1;
        return `emp_${String(nextNum).padStart(3, '0')}`;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const validationErrors = validateForm();

        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        setLoading(true);
        await new Promise(resolve => setTimeout(resolve, 1000));

        try {
            const newEmployee = {
                id: generateEmployeeId(),
                email: formData.email,
                password: formData.password,
                role: 'employee',
                name: formData.name,
                department: formData.department,
                company: formData.company,
                subRole: formData.subRole,
                salary: parseFloat(formData.salary),
                teamLead: formData.subRole === 'Team Lead' ? null : formData.teamLead,
                teamLeadName: formData.subRole === 'Team Lead' ? null : formData.teamLeadName,
                isTeamLead: formData.subRole === 'Team Lead',
                createdAt: new Date().toISOString()
            };

            const existingEmployees = JSON.parse(localStorage.getItem('employees') || '[]');
            const updatedEmployees = [...existingEmployees, newEmployee];
            localStorage.setItem('employees', JSON.stringify(updatedEmployees));

            setSuccess(true);
            setErrors({});

            setFormData({
                name: '',
                email: '',
                password: '',
                department: '',
                company: 'TechnoIT',
                subRole: '',
                salary: '',
                confirmPassword: '',
                teamLead: '',
                teamLeadName: ''
            });
            setShowTeamLeadField(false);

            loadTeamLeads();

            setTimeout(() => {
                router.push('/hr/view-employees');
            }, 2000);

        } catch (error) {
            setErrors({ submit: 'Failed to add employee. Please try again.' });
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

    return (
        <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
            <Container maxWidth="md">
                <Paper sx={{ p: 4, borderRadius: 2, boxShadow: 3 }}>
                    {success && (
                        <Alert severity="success" sx={{ mb: 3 }}>
                            Employee added successfully! Redirecting to dashboard...
                        </Alert>
                    )}

                    {errors.submit && (
                        <Alert severity="error" sx={{ mb: 3 }}>
                            {errors.submit}
                        </Alert>
                    )}

                    <Box component="form" onSubmit={handleSubmit}>
                        <Grid container spacing={3}>
                            {/* Basic Information */}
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

                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth
                                    label="Password"
                                    name="password"
                                    type={showPassword ? 'text' : 'password'}
                                    value={formData.password}
                                    onChange={handleChange}
                                    error={!!errors.password}
                                    helperText={errors.password}
                                    required
                                    InputProps={{
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton
                                                    onClick={() => setShowPassword(!showPassword)}
                                                    edge="end"
                                                >
                                                    {showPassword ? <VisibilityOff /> : <Visibility />}
                                                </IconButton>
                                            </InputAdornment>
                                        ),
                                    }}
                                />
                            </Grid>

                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth
                                    label="Confirm Password"
                                    name="confirmPassword"
                                    type={showConfirmPassword ? 'text' : 'password'}
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    error={!!errors.confirmPassword}
                                    helperText={errors.confirmPassword}
                                    required
                                    InputProps={{
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton
                                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                    edge="end"
                                                >
                                                    {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                                                </IconButton>
                                            </InputAdornment>
                                        ),
                                    }}
                                />
                            </Grid>

                            {/* Job Details */}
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

                            {/* Salary Field */}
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

                            {/* Team Lead Selection */}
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

                            {/* Info message for Team Lead */}
                            {formData.subRole === 'Team Lead' && (
                                <Grid item xs={12}>
                                    <Alert severity="info" sx={{ mt: 1 }}>
                                        <Typography variant="body2">
                                            As a Team Lead, you won't be assigned to any other Team Lead.
                                        </Typography>
                                    </Alert>
                                </Grid>
                            )}

                            {/* Submit Buttons */}
                            <Grid item xs={12} sx={{ mt: 2 }}>
                                <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                                    <Button
                                        variant="outlined"
                                        onClick={() => router.push('/hr/dashboard')}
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
                                        {loading ? 'Adding...' : 'Add Employee'}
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