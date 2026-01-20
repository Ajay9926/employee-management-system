'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
    Box,
    Typography,
    Alert,
    Paper
} from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import { authenticateUser, redirectBasedOnRole } from '@/utils/auth';
import FormInput from '@/components/common/FormInput';
import FormButton from '@/components/common/FormButton';

export default function LoginForm() {
    const router = useRouter();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        await new Promise((res) => setTimeout(res, 1000));

        const result = authenticateUser(email, password);

        if (result.success) {
            router.push(redirectBasedOnRole(result.user.role));
        } else {
            setError(result.message);
        }

        setLoading(false);
    };

    const demoCredentials = [
        {
            displayRole: 'Admin (Owner)',
            email: 'kuldipjain@technoit.com',
            password: 'kuldip123',
            actualRole: 'owner' 
        },
        {
            displayRole: 'HR',
            email: 'shwetabharti@technoit.com',
            password: 'shweta123',
            actualRole: 'hr'
        },
        {
            displayRole: 'Team Lead',
            email: 'shailendrarathore@technoit.com',
            password: 'shailendra123',
            actualRole: 'employee'
        },
        {
            displayRole: 'Employee',
            email: 'ajayraj@technoit.com',
            password: 'ajay123',
            actualRole: 'employee'
        }
    ];


    return (
        <Box component="form" onSubmit={handleSubmit} sx={{ p: 4 }}>
            {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

            <FormInput
                label="Email Address"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
            />

            <FormInput
                label="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                showToggle
                showValue={showPassword}
                onToggle={() => setShowPassword(!showPassword)}
                iconOn={<Visibility />}
                iconOff={<VisibilityOff />}
            />

            <FormButton
                text="Login"
                loadingText="Logging in..."
                loading={loading}
                type="submit"
                sx={{ mt: 3, mb: 2 }}
            />

            <Typography align="center" variant="body2" sx={{ mt: 3, mb: 2 }}>
                Demo Credentials
            </Typography>

            {demoCredentials.map((cred, index) => (
                <Paper
                    key={index}
                    sx={{ p: 2, mb: 1, cursor: 'pointer' }}
                    onClick={() => {
                        setEmail(cred.email);
                        setPassword(cred.password);
                    }}
                >
                    <Typography fontWeight="medium">{cred.role}</Typography>
                    <Typography variant="body2">Email: {cred.email}</Typography>
                    <Typography variant="body2">Password: {cred.password}</Typography>
                </Paper>
            ))}
        </Box>
    );
}