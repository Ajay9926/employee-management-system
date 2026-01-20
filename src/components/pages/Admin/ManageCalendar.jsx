'use client';

import { useState, useEffect } from 'react';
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
    IconButton,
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
    Alert,
    Snackbar,
    Fab,
} from '@mui/material';
import {
    CalendarMonth,
    Add,
    Edit,
    Delete,
    Event,
    ArrowBack,
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import AdminHeader from '@/components/Layout/AdminHeader';
import { getCurrentUser } from '@/utils/auth';
import {
    getAllHolidays,
    addHoliday,
    updateHoliday,
    deleteHoliday,
    HOLIDAY_TYPES,
    getHolidayTypeLabel,
    getHolidayTypeColor,
    initializeDefaultHolidays,
} from '@/utils/calendar';

export default function ManageCalendar() {
    const router = useRouter();
    const [user, setUser] = useState(null);
    const [holidays, setHolidays] = useState([]);
    const [loading, setLoading] = useState(true);
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: '',
        severity: 'success'
    });

    const [dialogOpen, setDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [selectedHoliday, setSelectedHoliday] = useState(null);
    const [isEditing, setIsEditing] = useState(false);

    const [formData, setFormData] = useState({
        title: '',
        date: new Date(),
        type: HOLIDAY_TYPES.PUBLIC,
        description: '',
    });

    useEffect(() => {
        const currentUser = getCurrentUser();
        if (!currentUser || currentUser.role !== 'owner') {
            router.push('/login');
        } else {
            setUser(currentUser);
            loadHolidays();
        }
    }, [router]);

    const loadHolidays = () => {
        try {
            setLoading(true);

            initializeDefaultHolidays();

            const allHolidays = getAllHolidays();
            const sortedHolidays = allHolidays.sort((a, b) =>
                new Date(b.date) - new Date(a.date)
            );
            setHolidays(sortedHolidays);
            setLoading(false);
        } catch (error) {
            console.error('Error loading holidays:', error);
            setLoading(false);
            showSnackbar('Error loading holidays', 'error');
        }
    };

    const handleOpenAddDialog = () => {
        setIsEditing(false);
        setFormData({
            title: '',
            date: new Date(),
            type: HOLIDAY_TYPES.PUBLIC,
            description: '',
        });
        setDialogOpen(true);
    };

    const handleOpenEditDialog = (holiday) => {
        setIsEditing(true);
        setSelectedHoliday(holiday);
        setFormData({
            title: holiday.title,
            date: new Date(holiday.date),
            type: holiday.type,
            description: holiday.description || '',
        });
        setDialogOpen(true);
    };

    const handleOpenDeleteDialog = (holiday) => {
        setSelectedHoliday(holiday);
        setDeleteDialogOpen(true);
    };

    const handleSaveHoliday = () => {
        try {
            const holidayData = {
                title: formData.title.trim(),
                date: formData.date.toISOString().split('T')[0],
                type: formData.type,
                description: formData.description.trim(),
                createdBy: user.id,
            };

            let result;
            if (isEditing && selectedHoliday) {
                result = updateHoliday(selectedHoliday.id, holidayData);
            } else {
                result = addHoliday(holidayData);
            }

            if (result.success) {
                showSnackbar(
                    isEditing ? 'Holiday updated successfully!' : 'Holiday added successfully!',
                    'success'
                );
                setDialogOpen(false);
                loadHolidays();
            } else {
                showSnackbar(result.message || 'Failed to save holiday', 'error');
            }
        } catch (error) {
            console.error('Error saving holiday:', error);
            showSnackbar('Error saving holiday', 'error');
        }
    };

    const handleDeleteHoliday = () => {
        try {
            if (!selectedHoliday) return;

            const result = deleteHoliday(selectedHoliday.id);

            if (result.success) {
                showSnackbar('Holiday deleted successfully!', 'success');
                setDeleteDialogOpen(false);
                loadHolidays();
            } else {
                showSnackbar(result.message || 'Failed to delete holiday', 'error');
            }
        } catch (error) {
            console.error('Error deleting holiday:', error);
            showSnackbar('Error deleting holiday', 'error');
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        try {
            return new Date(dateString).toLocaleDateString('en-US', {
                weekday: 'short',
                year: 'numeric',
                month: 'short',
                day: 'numeric'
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

    const handleCloseSnackbar = () => {
        setSnackbar({ ...snackbar, open: false });
    };

    const holidaysByYear = {};
    holidays.forEach(holiday => {
        const year = new Date(holiday.date).getFullYear();
        if (!holidaysByYear[year]) {
            holidaysByYear[year] = [];
        }
        holidaysByYear[year].push(holiday);
    });

    if (!user) return null;

    return (
        <LocalizationProvider dateAdapter={AdapterDateFns}>
            <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
                {/* Admin Header */}
                <AdminHeader
                    title="Manage Calendar"
                    subtitle="Holidays & Company Calendar"
                    user={user}
                    showRefresh={true}
                    onRefresh={loadHolidays}
                    showBackButton={true}
                    onBack={() => router.push('/admin')}
                />

                {/* Snackbar */}
                <Snackbar
                    open={snackbar.open}
                    autoHideDuration={3000}
                    onClose={handleCloseSnackbar}
                    anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
                >
                    <Alert onClose={handleCloseSnackbar} severity={snackbar.severity}>
                        {snackbar.message}
                    </Alert>
                </Snackbar>

                {/* Main Content */}
                <Container maxWidth="lg" sx={{ py: 4 }}>
                    {/* Header */}
                    <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Box>
                            <Typography variant="h4" sx={{ fontWeight: 700, color: 'text.primary' }}>
                                📅 Company Calendar
                            </Typography>
                            <Typography variant="body1" color="text.secondary">
                                Manage public holidays, restricted holidays, and company events
                            </Typography>
                        </Box>
                        <Button
                            variant="contained"
                            startIcon={<Add />}
                            onClick={handleOpenAddDialog}
                            sx={{ bgcolor: 'primary.main' }}
                        >
                            Add Holiday
                        </Button>
                    </Box>

                    {/* Stats Overview */}
                    <Grid container spacing={3} sx={{ mb: 4 }}>
                        <Grid item xs={12} sm={6} md={3}>
                            <Card sx={{ bgcolor: 'primary.50' }}>
                                <CardContent sx={{ textAlign: 'center' }}>
                                    <Typography variant="h4" color="primary.main" sx={{ fontWeight: 700 }}>
                                        {holidays.length}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Total Holidays
                                    </Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <Card sx={{ bgcolor: 'warning.50' }}>
                                <CardContent sx={{ textAlign: 'center' }}>
                                    <Typography variant="h4" color="warning.main" sx={{ fontWeight: 700 }}>
                                        {holidays.filter(h => h.type === HOLIDAY_TYPES.RESTRICTED).length}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Restricted Holidays
                                    </Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <Card sx={{ bgcolor: 'success.50' }}>
                                <CardContent sx={{ textAlign: 'center' }}>
                                    <Typography variant="h4" color="success.main" sx={{ fontWeight: 700 }}>
                                        {new Set(holidays.map(h => new Date(h.date).getFullYear())).size}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Years Covered
                                    </Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <Card sx={{ bgcolor: 'info.50' }}>
                                <CardContent sx={{ textAlign: 'center' }}>
                                    <Typography variant="h4" color="info.main" sx={{ fontWeight: 700 }}>
                                        {holidays.filter(h => h.type === HOLIDAY_TYPES.PUBLIC).length}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Public Holidays
                                    </Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                    </Grid>

                    {/* Holidays List by Year */}
                    {Object.keys(holidaysByYear).sort((a, b) => b - a).map(year => (
                        <Paper key={year} sx={{ p: 3, mb: 4 }}>
                            <Typography variant="h6" sx={{ mb: 3, color: 'primary.main', fontWeight: 600 }}>
                                🎉 {year} Holidays ({holidaysByYear[year].length})
                            </Typography>

                            <TableContainer>
                                <Table>
                                    <TableHead>
                                        <TableRow>
                                            <TableCell><strong>Date</strong></TableCell>
                                            <TableCell><strong>Holiday Name</strong></TableCell>
                                            <TableCell><strong>Type</strong></TableCell>
                                            <TableCell><strong>Description</strong></TableCell>
                                            <TableCell><strong>Actions</strong></TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {holidaysByYear[year].map(holiday => (
                                            <TableRow key={holiday.id} hover>
                                                <TableCell>
                                                    <Typography variant="body1" fontWeight={500}>
                                                        {formatDate(holiday.date)}
                                                    </Typography>
                                                </TableCell>
                                                <TableCell>
                                                    <Typography variant="body1" fontWeight={600}>
                                                        {holiday.title}
                                                    </Typography>
                                                </TableCell>
                                                <TableCell>
                                                    <Chip
                                                        label={getHolidayTypeLabel(holiday.type)}
                                                        color={getHolidayTypeColor(holiday.type)}
                                                        size="small"
                                                    />
                                                </TableCell>
                                                <TableCell>
                                                    <Typography variant="body2" color="text.secondary">
                                                        {holiday.description || 'No description'}
                                                    </Typography>
                                                </TableCell>
                                                <TableCell>
                                                    <Box sx={{ display: 'flex', gap: 1 }}>
                                                        <Button
                                                            size="small"
                                                            variant="outlined"
                                                            startIcon={<Edit />}
                                                            onClick={() => handleOpenEditDialog(holiday)}
                                                        >
                                                            Edit
                                                        </Button>
                                                        <Button
                                                            size="small"
                                                            variant="outlined"
                                                            color="error"
                                                            startIcon={<Delete />}
                                                            onClick={() => handleOpenDeleteDialog(holiday)}
                                                        >
                                                            Delete
                                                        </Button>
                                                    </Box>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Paper>
                    ))}

                    {holidays.length === 0 && !loading && (
                        <Paper sx={{ p: 4, textAlign: 'center' }}>
                            <Event sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
                            <Typography variant="h6" color="text.secondary" sx={{ mb: 2 }}>
                                No holidays found
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                                Add holidays to create your company calendar
                            </Typography>
                            <Button
                                variant="contained"
                                startIcon={<Add />}
                                onClick={handleOpenAddDialog}
                            >
                                Add First Holiday
                            </Button>
                        </Paper>
                    )}

                    {/* Floating Action Button for Quick Add */}
                    <Fab
                        color="primary"
                        sx={{
                            position: 'fixed',
                            bottom: 32,
                            right: 32,
                        }}
                        onClick={handleOpenAddDialog}
                    >
                        <Add />
                    </Fab>
                </Container>

                {/* Add/Edit Holiday Dialog */}
                <Dialog
                    open={dialogOpen}
                    onClose={() => setDialogOpen(false)}
                    maxWidth="sm"
                    fullWidth
                >
                    <DialogTitle>
                        {isEditing ? 'Edit Holiday' : 'Add New Holiday'}
                    </DialogTitle>
                    <DialogContent>
                        <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 3 }}>
                            <TextField
                                label="Holiday Name"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                fullWidth
                                required
                                placeholder="e.g., Diwali, New Year, Republic Day"
                            />

                            <DatePicker
                                label="Holiday Date *"
                                value={formData.date}
                                onChange={(date) => setFormData({ ...formData, date })}
                                renderInput={(params) => <TextField {...params} fullWidth />}
                            />

                            <FormControl fullWidth>
                                <InputLabel>Holiday Type *</InputLabel>
                                <Select
                                    value={formData.type}
                                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                    label="Holiday Type"
                                >
                                    <MenuItem value={HOLIDAY_TYPES.PUBLIC}>Public Holiday</MenuItem>
                                    <MenuItem value={HOLIDAY_TYPES.RESTRICTED}>Restricted Holiday</MenuItem>
                                    <MenuItem value={HOLIDAY_TYPES.COMPANY}>Company Holiday</MenuItem>
                                    <MenuItem value={HOLIDAY_TYPES.NATIONAL}>National Holiday</MenuItem>
                                    <MenuItem value={HOLIDAY_TYPES.STATE}>State Holiday</MenuItem>
                                </Select>
                            </FormControl>

                            <TextField
                                label="Description"
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                multiline
                                rows={3}
                                fullWidth
                                placeholder="Optional: Add details about this holiday..."
                            />

                            {formData.type === HOLIDAY_TYPES.RESTRICTED && (
                                <Alert severity="info">
                                    Restricted Holidays (RH): Employees can choose to work on these days.
                                </Alert>
                            )}
                        </Box>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
                        <Button
                            variant="contained"
                            onClick={handleSaveHoliday}
                            disabled={!formData.title.trim() || !formData.date}
                        >
                            {isEditing ? 'Update Holiday' : 'Add Holiday'}
                        </Button>
                    </DialogActions>
                </Dialog>

                {/* Delete Confirmation Dialog */}
                <Dialog
                    open={deleteDialogOpen}
                    onClose={() => setDeleteDialogOpen(false)}
                >
                    <DialogTitle>Delete Holiday</DialogTitle>
                    <DialogContent>
                        <Typography>
                            Are you sure you want to delete "{selectedHoliday?.title}"?
                        </Typography>
                        <Alert severity="warning" sx={{ mt: 2 }}>
                            This action cannot be undone. This holiday will be removed from all calendars.
                        </Alert>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
                        <Button
                            variant="contained"
                            color="error"
                            onClick={handleDeleteHoliday}
                        >
                            Delete
                        </Button>
                    </DialogActions>
                </Dialog>
            </Box>
        </LocalizationProvider>
    );
}