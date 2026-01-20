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
import {
    ArrowBack,
    AdminPanelSettings,
    Logout,
} from '@mui/icons-material';
import { getCurrentUser, logoutUser } from '@/utils/auth';

export default function AdminHeader({
    title = 'Admin Dashboard',
    subtitle = 'System Administration',
    showBackButton = false,
    backUrl = '/admin/dashboard'
}) {
    const router = useRouter();
    const user = getCurrentUser();

    const handleLogout = () => {
        logoutUser();
        router.push('/login');
    };

    const handleBack = () => {
        router.push(backUrl);
    };

    if (!user) return null;

    return (
        <Paper
            sx={{
                bgcolor: 'primary.dark',
                color: 'white',
                p: 3,
                borderRadius: 0,
                boxShadow: 4,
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
                                    '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' }
                                }}
                            >
                                <ArrowBack />
                            </IconButton>
                        )}
                        <AdminPanelSettings sx={{ fontSize: 40 }} />
                        <Box>
                            <Typography variant="h5" fontWeight={700}>
                                {title}
                            </Typography>
                            <Typography variant="body2" sx={{ opacity: 0.9 }}>
                                {subtitle}
                            </Typography>
                        </Box>
                    </Box>

                    {/* Right Side - User Info and Logout Button */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                        {/* User Info */}
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Avatar
                                sx={{
                                    bgcolor: 'secondary.main',
                                    width: 40,
                                    height: 40,
                                    border: '2px solid white'
                                }}
                            >
                                {user.name.charAt(0)}
                            </Avatar>
                            <Box sx={{ textAlign: 'left' }}>
                                <Typography variant="body1" fontWeight={600}>
                                    {user.name}
                                </Typography>
                                <Typography variant="caption" sx={{ opacity: 0.9 }}>
                                    ADMIN
                                </Typography>
                            </Box>
                        </Box>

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