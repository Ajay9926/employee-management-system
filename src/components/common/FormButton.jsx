'use client';
import { Button } from '@mui/material';

export default function FormButton({
    text,
    loadingText = 'Loading...',
    loading = false,
    ...props
}) {
    return (
        <Button
            fullWidth
            variant="contained"
            size="large"
            disabled={loading}
            {...props}
        >
            {loading ? loadingText : text}
        </Button>
    );
}
