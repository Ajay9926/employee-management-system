export const DEMO_USERS = [
    {
        id: 'admin_001',
        email: 'kuldipjain@technoit.com',
        password: 'kuldip123',
        role: 'owner',
        name: 'Kuldip Jain',
        department: 'Administration',
        company: 'TechnoIT',
        subRole: null,
        teamLead: null,
        salary: null,
    },
    {
        id: 'hr_001',
        email: 'shwetabharti@technoit.com',
        password: 'shweta123',
        role: 'hr',
        name: 'Shweta Bharti',
        department: 'Human Resources',
        company: 'TechnoIT',
        subRole: 'HR Executive',
        teamLead: null,
        salary: 25000,
    },
    {
        id: 'emp_001',
        email: 'shailendrarathore@technoit.com',
        password: 'shailendra123',
        role: 'employee',
        name: 'Shailendra Rathore',
        department: 'Engineering',
        company: 'TechnoIT',
        subRole: 'Team Lead',
        teamLead: null,
        isTeamLead: true,
        salary: 50000,
    },
    {
        id: 'emp_002',
        email: 'ajayraj@technoit.com',
        password: 'ajay123',
        role: 'employee',
        name: 'Ajay Raj',
        department: 'Engineering',
        company: 'TechnoIT',
        subRole: 'Software Developer',
        teamLead: 'emp_001', 
        teamLeadName: 'Shailendra Rathore', 
        salary: 35000,
    }
];

export const ROUTES = {
    LOGIN: '/login',
    ADMIN_DASHBOARD: '/admin/dashboard',
    HR_DASHBOARD: '/hr/dashboard',
    EMPLOYEE_DASHBOARD: '/employee/dashboard',
};

export const DEPARTMENTS = [
    'Engineering',
    'Human Resources',
    'Marketing',
];

export const SUB_ROLES = [
    'Team Lead',
    'Software Developer',
    'UI/UX Designer',
    'Business Analyst',
    'Business Development Executive',
    'HR Executive'
];

export const COMPANIES = [
    'TechnoIT',
];