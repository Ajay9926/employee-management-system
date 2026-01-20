'use client';
import { useRouter } from 'next/navigation';
import {
    Box,
    Container,
    Paper,
    Typography,
    Avatar,
    IconButton,
    Button,
} from '@mui/material';
import { ArrowBack, People, Logout } from '@mui/icons-material';
import { getCurrentUser, logoutUser } from '@/utils/auth';

export default function HRHeader({
    title = 'HR Dashboard',
    subtitle = 'Human Resources Management',
    showBackButton = false,
    showAddButton = false,
    backUrl = '/hr/dashboard'
}) {
    const router = useRouter();
    const user = getCurrentUser();

    const handleLogout = () => {
        logoutUser();
        router.push('/login');
    };

    const handleBack = () => {
        if (user?.role === 'owner') {
            router.push('/admin/dashboard');
        } else {
            router.push(backUrl);
        }
    };

    const handleAddEmployee = () => {
        router.push('/hr/add-employee');
    };

    const getTitle = () => {
        if (user?.role === 'owner') {
            return 'Admin Dashboard';
        }
        return title;
    };

    const getSubtitle = () => {
        if (user?.role === 'owner') {
            return 'System Administration';
        }
        return subtitle;
    };

    const getBackUrl = () => {
        if (user?.role === 'owner') {
            return '/admin/dashboard';
        }
        return backUrl;
    };

    const isHR = user?.role === 'hr';
    const isAdmin = user?.role === 'owner';

    if (!user) return null;

    return (
        <Paper
            sx={{
                bgcolor: isAdmin ? 'primary.dark' : 'secondary.main',
                color: 'white',
                p: 3,
                borderRadius: 0,
                boxShadow: 3,
                mb: 4,
                position: 'sticky',
                top: 0,
                zIndex: 1000,
            }}
        >
            <Container maxWidth="lg">
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    {/* Left Side - Title and Back Button */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        {showBackButton && (
                            <IconButton
                                onClick={handleBack}
                                sx={{
                                    color: 'white',
                                    '&:hover': {
                                        bgcolor: 'rgba(255,255,255,0.1)'
                                    }
                                }}
                            >
                                <ArrowBack />
                            </IconButton>
                        )}
                        <People sx={{ fontSize: 40 }} />
                        <Box>
                            <Typography variant="h5" fontWeight={600}>
                                {getTitle()}
                            </Typography>
                            <Typography variant="body2" sx={{ opacity: 0.9 }}>
                                {getSubtitle()}
                            </Typography>
                        </Box>
                    </Box>

                    {/* Right Side - User Info and Actions */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                        <Box sx={{ textAlign: 'right' }}>
                            <Typography variant="body1" fontWeight={500}>
                                {user.name}
                                {isAdmin && (
                                    <Typography component="span" variant="caption" sx={{ ml: 1, bgcolor: 'white', color: 'primary.dark', px: 1, py: 0.2, borderRadius: 1 }}>
                                        ADMIN
                                    </Typography>
                                )}
                                {isHR && (
                                    <Typography component="span" variant="caption" sx={{ ml: 1, bgcolor: 'white', color: 'secondary.main', px: 1, py: 0.2, borderRadius: 1 }}>
                                        HR
                                    </Typography>
                                )}
                            </Typography>
                            <Typography variant="body2" sx={{ opacity: 0.9 }}>
                                {user.email}
                            </Typography>
                        </Box>
                        <Avatar sx={{
                            bgcolor: isAdmin ? 'primary.main' : 'secondary.dark'
                        }}>
                            {user.name.charAt(0)}
                        </Avatar>

                        {/* Add Employee Button - ONLY SHOW FOR HR */}
                        {showAddButton && isHR && (
                            <Button
                                variant="contained"
                                color="primary"
                                onClick={handleAddEmployee}
                                sx={{
                                    bgcolor: 'white',
                                    color: 'secondary.main',
                                    '&:hover': {
                                        bgcolor: '#f5f5f5',
                                        transform: 'translateY(-1px)'
                                    }
                                }}
                            >
                                + Add New
                            </Button>
                        )}

                        {/* Logout Button */}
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
    );
}