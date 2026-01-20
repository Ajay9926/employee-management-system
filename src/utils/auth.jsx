'use client';
import { ROUTES, DEMO_USERS } from './constants';

export const getCurrentUser = () => {
    if (typeof window !== 'undefined') {
        try {
            const userStr = localStorage.getItem('currentUser');
            if (userStr) {
                return JSON.parse(userStr);
            }
        } catch (error) {
            console.error('Error getting current user:', error);
        }
    }
    return null;
};

export const loginUser = (email, password) => {
    try {
        const demoUser = DEMO_USERS.find(user =>
            user.email === email && user.password === password
        );

        if (demoUser) {
            const userData = { ...demoUser };
            delete userData.password; 
            localStorage.setItem('currentUser', JSON.stringify(userData));
            return { success: true, user: userData };
        }

        if (typeof window !== 'undefined') {
            const addedEmployees = JSON.parse(localStorage.getItem('employees') || '[]');
            const addedUser = addedEmployees.find(emp =>
                emp.email === email && emp.password === password
            );

            if (addedUser) {
                const userData = { ...addedUser };
                delete userData.password;
                localStorage.setItem('currentUser', JSON.stringify(userData));
                return { success: true, user: userData };
            }
        }

        return { success: false, message: 'Invalid email or password' };
    } catch (error) {
        console.error('Login error:', error);
        return { success: false, message: 'An error occurred during login' };
    }
};

export const logoutUser = () => {
    if (typeof window !== 'undefined') {
        localStorage.removeItem('currentUser');
    }
};

export const isAuthenticated = () => {
    return getCurrentUser() !== null;
};

export const getUserRole = () => {
    const user = getCurrentUser();
    return user ? user.role : null;
};

const getAllUsers = () => {
    if (typeof window !== 'undefined') {
        const addedEmployees = JSON.parse(localStorage.getItem('employees') || '[]');
        return [...DEMO_USERS, ...addedEmployees];
    }
    return DEMO_USERS;
};

export const authenticateUser = (email, password) => {
    const allUsers = getAllUsers();
    const user = allUsers.find(
        user => user.email === email && user.password === password
    );

    if (user) {
        localStorage.setItem('currentUser', JSON.stringify(user));
        return {
            success: true,
            user: {
                id: user.id,
                email: user.email,
                role: user.role,
                name: user.name,
                department: user.department,
                company: user.company,
                subRole: user.subRole
            }
        };
    }

    return {
        success: false,
        message: 'Invalid email or password'
    };
};


export const redirectBasedOnRole = (role) => {
    console.log('Redirecting for role:', role);
    switch (role) {
        case 'owner':
            return ROUTES.ADMIN_DASHBOARD;
        case 'hr':
            return ROUTES.HR_DASHBOARD;
        case 'employee':
            return ROUTES.EMPLOYEE_DASHBOARD;
        default:
            console.log('Unknown role, redirecting to login');
            return ROUTES.LOGIN;
    }
};