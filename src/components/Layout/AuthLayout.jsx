'use client';
import { Container, Box, Typography } from '@mui/material';

export default function AuthLayout({ children }) {
    return (
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                padding: 2,
            }}
        >
            <Container maxWidth="sm">
                <Box
                    sx={{
                        background: 'white',
                        borderRadius: 2,
                        boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
                        overflow: 'hidden',
                    }}
                >
                    <Box
                        sx={{
                            background: 'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)',
                            padding: 3,
                            textAlign: 'center',
                        }}
                    >
                        <Typography variant="h4" sx={{ color: 'white', fontWeight: 600 }}>
                            Employee Management System
                        </Typography>
                        <Typography variant="subtitle1" sx={{ color: 'rgba(255,255,255,0.8)', mt: 1 }}>
                            Welcome Back! Please login to continue
                        </Typography>
                    </Box>
                    {children}
                </Box>
            </Container>
        </Box>
    );
}