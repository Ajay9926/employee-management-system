'use client';
import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Box, Container, CircularProgress, Alert } from '@mui/material';
import HRHeader from '@/components/Layout/HRHeader';
import { getCurrentUser } from '@/utils/auth';
import EditEmployeeForm from '@/components/pages/HR/EditEmployee';

export default function EditEmployeePage() {
    const router = useRouter();
    const params = useParams();
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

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

    if (error) {
        return (
            <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', py: 4 }}>
                <HRHeader
                    title="Edit Employee"
                    subtitle="Edit employee details"
                    showBackButton={true}
                    showAddButton={false}
                    backUrl="/hr/dashboard"
                />
                <Container maxWidth="md">
                    <Alert severity="error" sx={{ mb: 3 }}>
                        {error}
                    </Alert>
                </Container>
            </Box>
        );
    }

    return (
        <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
            <HRHeader
                title="Edit Employee"
                subtitle="Update employee details"
                showBackButton={true}
                showAddButton={false}
                backUrl="/hr/dashboard"
            />

            <Container maxWidth="md" sx={{ py: 4 }}>
                <EditEmployeeForm employeeId={params.id} />
            </Container>
        </Box>
    );
}