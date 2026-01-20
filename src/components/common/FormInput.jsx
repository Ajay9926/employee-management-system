'use client';
import {
    TextField,
    IconButton,
    InputAdornment
} from '@mui/material';

export default function FormInput({
    label,
    type = 'text',
    value,
    onChange,
    required = false,
    showToggle = false,
    showValue,
    onToggle,
    iconOn,
    iconOff,
}) {
    return (
        <TextField
            fullWidth
            label={label}
            type={showToggle ? (showValue ? 'text' : 'password') : type}
            value={value}
            onChange={onChange}
            margin="normal"
            required={required}
            variant="outlined"
            InputProps={
                showToggle
                    ? {
                        endAdornment: (
                            <InputAdornment position="end">
                                <IconButton onClick={onToggle} edge="end">
                                    {showValue ? iconOff : iconOn}
                                </IconButton>
                            </InputAdornment>
                        ),
                    }
                    : {}
            }
        />
    );
}
