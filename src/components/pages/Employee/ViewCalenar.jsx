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
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    IconButton,
    Alert,
    Stack,
    Badge,
} from '@mui/material';
import {
    CalendarMonth,
    ArrowBack,
    ArrowForward,
    Event,
    Today,
} from '@mui/icons-material';
import { getCurrentUser } from '@/utils/auth';
import { getAllHolidays, getHolidayTypeLabel, getHolidayTypeColor } from '@/utils/calendar';

export default function ViewCalendar() {
    const router = useRouter();
    const [user, setUser] = useState(null);
    const [holidays, setHolidays] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
    const [viewMode, setViewMode] = useState('year');

    useEffect(() => {
        const currentUser = getCurrentUser();
        if (!currentUser) {
            router.push('/login');
        } else {
            setUser(currentUser);
            loadHolidays();
        }
    }, [router, currentYear, viewMode]);

    const loadHolidays = () => {
        try {
            setLoading(true);
            const allHolidays = getAllHolidays();

            if (viewMode === 'year') {
                const yearHolidays = allHolidays.filter(holiday => {
                    const holidayYear = new Date(holiday.date).getFullYear();
                    return holidayYear === currentYear;
                });

                const sortedHolidays = yearHolidays.sort((a, b) =>
                    new Date(a.date) - new Date(b.date)
                );

                setHolidays(sortedHolidays);
            } else {
                const sortedAllHolidays = allHolidays.sort((a, b) =>
                    new Date(b.date) - new Date(a.date)
                );
                setHolidays(sortedAllHolidays);
            }

            setLoading(false);
        } catch (error) {
            console.error('Error loading holidays:', error);
            setLoading(false);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        try {
            return new Date(dateString).toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        } catch (error) {
            return dateString;
        }
    };

    const formatShortDate = (dateString) => {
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

    const getDayName = (dateString) => {
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('en-US', { weekday: 'short' });
        } catch (error) {
            return '-';
        }
    };

    const handleYearChange = (direction) => {
        if (direction === 'prev') {
            setCurrentYear(currentYear - 1);
        } else {
            setCurrentYear(currentYear + 1);
        }
    };

    const handleBackToDashboard = () => {
        if (user?.role === 'admin' || user?.role === 'owner') {
            router.push('/admin/dashboard');
        } else if (user?.role === 'hr') {
            router.push('/hr/dashboard');
        } else {
            router.push('/employee/dashboard');
        }
    };

    const toggleViewMode = () => {
        setViewMode(viewMode === 'year' ? 'all' : 'year');
    };

    if (!user) return null;

    const holidaysByMonth = {};
    holidays.forEach(holiday => {
        const date = new Date(holiday.date);
        const month = date.toLocaleDateString('en-US', { month: 'long' });
        const year = date.getFullYear();

        if (viewMode === 'year') {
            if (!holidaysByMonth[month]) {
                holidaysByMonth[month] = [];
            }
            holidaysByMonth[month].push(holiday);
        } else {
            const key = `${year}-${month}`;
            if (!holidaysByMonth[key]) {
                holidaysByMonth[key] = [];
            }
            holidaysByMonth[key].push(holiday);
        }
    });

    const currentMonth = new Date().toLocaleDateString('en-US', { month: 'long' });
    const currentMonthHolidays = holidays.filter(h =>
        new Date(h.date).getMonth() === new Date().getMonth() &&
        new Date(h.date).getFullYear() === currentYear
    );

    const allYears = [...new Set(holidays.map(h => new Date(h.date).getFullYear()))].sort((a, b) => b - a);

    return (
        <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
            <Paper
                sx={{
                    bgcolor: 'primary.main',
                    color: 'white',
                    p: 3,
                    borderRadius: 0,
                    boxShadow: 3,
                }}
            >
                <Container maxWidth="lg">
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <CalendarMonth sx={{ fontSize: 40 }} />
                            <Box>
                                <Typography variant="h5" fontWeight={600}>
                                    Company Calendar
                                </Typography>
                                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                                    {viewMode === 'year' ? `Viewing ${currentYear} holidays` : 'Viewing all holidays'}
                                </Typography>
                            </Box>
                        </Box>
                        <Box sx={{ display: 'flex', gap: 2 }}>
                            <Button
                                variant="outlined"
                                startIcon={<ArrowBack />}
                                onClick={handleBackToDashboard}
                                sx={{
                                    color: 'white',
                                    borderColor: 'white',
                                    '&:hover': {
                                        bgcolor: 'rgba(255,255,255,0.1)'
                                    }
                                }}
                            >
                                Back to Dashboard
                            </Button>
                        </Box>
                    </Box>
                </Container>
            </Paper>

            {/* Main Content */}
            <Container maxWidth="lg" sx={{ py: 4 }}>
                {/* View Controls */}
                <Paper sx={{ p: 3, mb: 4 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                        <Typography variant="h5" fontWeight={600}>
                            {viewMode === 'year' ? `📅 ${currentYear} Holiday Calendar` : '📅 All Holidays Calendar'}
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                            {viewMode === 'year' && (
                                <>
                                    <IconButton onClick={() => handleYearChange('prev')}>
                                        <ArrowBack />
                                    </IconButton>
                                    <Button
                                        variant="outlined"
                                        startIcon={<Today />}
                                        onClick={() => setCurrentYear(new Date().getFullYear())}
                                    >
                                        Current Year
                                    </Button>
                                    <IconButton onClick={() => handleYearChange('next')}>
                                        <ArrowForward />
                                    </IconButton>
                                </>
                            )}
                            <Button
                                variant="contained"
                                onClick={toggleViewMode}
                                sx={{ ml: 2 }}
                            >
                                {viewMode === 'year' ? 'View All Years' : `View ${currentYear} Only`}
                            </Button>
                        </Box>
                    </Box>

                    {/* Stats */}
                    <Grid container spacing={2} sx={{ mb: 3 }}>
                        <Grid item xs={12} sm={6} md={3}>
                            <Card sx={{ bgcolor: 'primary.50' }}>
                                <CardContent sx={{ textAlign: 'center' }}>
                                    <Typography variant="h4" color="primary.main">
                                        {holidays.length}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        {viewMode === 'year' ? 'This Year\'s Holidays' : 'Total Holidays'}
                                    </Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <Card sx={{ bgcolor: 'success.50' }}>
                                <CardContent sx={{ textAlign: 'center' }}>
                                    <Typography variant="h4" color="success.main">
                                        {allYears.length}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Years Covered
                                    </Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <Card sx={{ bgcolor: 'warning.50' }}>
                                <CardContent sx={{ textAlign: 'center' }}>
                                    <Typography variant="h4" color="warning.main">
                                        {holidays.filter(h => h.type === 'restricted').length}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Restricted Holidays
                                    </Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <Card sx={{ bgcolor: 'info.50' }}>
                                <CardContent sx={{ textAlign: 'center' }}>
                                    <Typography variant="h4" color="info.main">
                                        {currentMonthHolidays.length}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        This Month's Holidays
                                    </Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                    </Grid>

                    {/* Year Selector for All View */}
                    {viewMode === 'all' && allYears.length > 0 && (
                        <Box sx={{ mt: 2 }}>
                            <Typography variant="subtitle1" sx={{ mb: 1 }}>
                                Jump to Year:
                            </Typography>
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                {allYears.map(year => (
                                    <Chip
                                        key={year}
                                        label={year}
                                        onClick={() => {
                                            setCurrentYear(year);
                                            setViewMode('year');
                                        }}
                                        color={year === currentYear ? 'primary' : 'default'}
                                        variant={year === currentYear ? 'filled' : 'outlined'}
                                    />
                                ))}
                            </Box>
                        </Box>
                    )}
                </Paper>

                {/* Holidays List */}
                {loading ? (
                    <Box sx={{ textAlign: 'center', py: 4 }}>
                        <Typography>Loading calendar...</Typography>
                    </Box>
                ) : holidays.length > 0 ? (
                    <Stack spacing={4}>
                        {Object.keys(holidaysByMonth).map(monthKey => (
                            <Paper key={monthKey} sx={{ p: 3 }}>
                                <Typography variant="h6" sx={{ mb: 3, color: 'primary.main' }}>
                                    🗓️ {viewMode === 'year' ? monthKey : monthKey.replace('-', ' ')}
                                    <Chip
                                        label={`${holidaysByMonth[monthKey].length} holiday(s)`}
                                        size="small"
                                        color="primary"
                                        variant="outlined"
                                        sx={{ ml: 2 }}
                                    />
                                </Typography>

                                <TableContainer>
                                    <Table>
                                        <TableHead>
                                            <TableRow>
                                                <TableCell><strong>Date</strong></TableCell>
                                                <TableCell><strong>Day</strong></TableCell>
                                                <TableCell><strong>Holiday Name</strong></TableCell>
                                                <TableCell><strong>Type</strong></TableCell>
                                                <TableCell><strong>Description</strong></TableCell>
                                                {viewMode === 'all' && <TableCell><strong>Year</strong></TableCell>}
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {holidaysByMonth[monthKey].map(holiday => (
                                                <TableRow
                                                    key={holiday.id}
                                                    hover
                                                    sx={{
                                                        bgcolor: new Date(holiday.date) < new Date() ? 'action.hover' : 'inherit'
                                                    }}
                                                >
                                                    <TableCell>
                                                        <Typography fontWeight={500}>
                                                            {formatShortDate(holiday.date)}
                                                        </Typography>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Typography>
                                                            {getDayName(holiday.date)}
                                                        </Typography>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Typography fontWeight={600}>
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
                                                    {viewMode === 'all' && (
                                                        <TableCell>
                                                            <Chip
                                                                label={new Date(holiday.date).getFullYear()}
                                                                size="small"
                                                                variant="outlined"
                                                            />
                                                        </TableCell>
                                                    )}
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            </Paper>
                        ))}
                    </Stack>
                ) : (
                    <Alert severity="info">
                        No holidays found {viewMode === 'year' ? `for ${currentYear}` : ''}. Please check back later.
                    </Alert>
                )}

                {/* Summary */}
                {holidays.length > 0 && (
                    <Paper sx={{ p: 3, mt: 4 }}>
                        <Typography variant="h6" sx={{ mb: 2 }}>
                            📊 Holiday Summary
                        </Typography>
                        <Grid container spacing={2}>
                            <Grid item xs={12} md={6}>
                                <Typography variant="body1">
                                    Total holidays in system: <strong>{getAllHolidays().length}</strong>
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    {viewMode === 'year'
                                        ? `${holidays.length} holidays in ${currentYear}`
                                        : `${holidays.length} holidays shown (all years)`
                                    }
                                </Typography>
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <Typography variant="body2">
                                    Last updated: {new Date().toLocaleDateString()}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    Calendar is managed by administration team
                                </Typography>
                            </Grid>
                        </Grid>
                    </Paper>
                )}
            </Container>
        </Box>
    );
}