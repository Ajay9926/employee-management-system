'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Box, Container, CircularProgress } from '@mui/material';
import AddEmployee from '@/components/pages/HR/AddEmployee';
import HRHeader from '@/components/Layout/HRHeader';
import { getCurrentUser } from '@/utils/auth';

export default function AddEmployeePage() {
    const router = useRouter();
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const currentUser = getCurrentUser();
        if (!currentUser || currentUser.role !== 'hr') {
            router.push('/login');
        } else {
            setUser(currentUser);
            setLoading(false);
        }
    }, [router]);

    if (loading) {
        return (
            <Box
                sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    minHeight: '100vh',
                }}
            >
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
            {/* Common Header */}
            <HRHeader
                title="Add New Employee"
                subtitle="Fill in the details to add a new employee"
                showBackButton={true}
                showAddButton={false}
                backUrl="/hr/dashboard"
            />

            <Container maxWidth="md" sx={{ py: 4 }}>
                <AddEmployee />
            </Container>
        </Box>
    );
}