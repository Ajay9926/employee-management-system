export const HOLIDAY_TYPES = {
    PUBLIC: 'public',
    RESTRICTED: 'restricted',
    COMPANY: 'company',
    NATIONAL: 'national',
    STATE: 'state'
};

export const getAllHolidays = () => {
    try {
        const holidays = localStorage.getItem('holidays');
        return holidays ? JSON.parse(holidays) : [];
    } catch (error) {
        console.error('Error getting holidays:', error);
        return [];
    }
};

export const saveHolidays = (holidays) => {
    try {
        localStorage.setItem('holidays', JSON.stringify(holidays));
        return true;
    } catch (error) {
        console.error('Error saving holidays:', error);
        return false;
    }
};

export const addHoliday = (holiday) => {
    try {
        const holidays = getAllHolidays();
        const newHoliday = {
            id: Date.now().toString(),
            ...holiday,
            createdAt: new Date().toISOString(),
            createdBy: holiday.createdBy || 'admin'
        };

        holidays.push(newHoliday);
        saveHolidays(holidays);
        return { success: true, holiday: newHoliday };
    } catch (error) {
        console.error('Error adding holiday:', error);
        return { success: false, message: error.message };
    }
};

export const updateHoliday = (holidayId, updates) => {
    try {
        const holidays = getAllHolidays();
        const index = holidays.findIndex(h => h.id === holidayId);

        if (index === -1) {
            return { success: false, message: 'Holiday not found' };
        }

        holidays[index] = { ...holidays[index], ...updates };
        saveHolidays(holidays);
        return { success: true, holiday: holidays[index] };
    } catch (error) {
        console.error('Error updating holiday:', error);
        return { success: false, message: error.message };
    }
};

export const deleteHoliday = (holidayId) => {
    try {
        const holidays = getAllHolidays();
        const filteredHolidays = holidays.filter(h => h.id !== holidayId);

        if (filteredHolidays.length === holidays.length) {
            return { success: false, message: 'Holiday not found' };
        }

        saveHolidays(filteredHolidays);
        return { success: true };
    } catch (error) {
        console.error('Error deleting holiday:', error);
        return { success: false, message: error.message };
    }
};

export const getHolidaysByYear = (year) => {
    try {
        const holidays = getAllHolidays();
        return holidays.filter(holiday => {
            const holidayYear = new Date(holiday.date).getFullYear();
            return holidayYear === year;
        });
    } catch (error) {
        console.error('Error getting holidays by year:', error);
        return [];
    }
};

export const getCurrentYearHolidays = () => {
    const currentYear = new Date().getFullYear();
    return getHolidaysByYear(currentYear);
};

export const isHoliday = (dateString) => {
    try {
        const date = new Date(dateString);
        const holidays = getAllHolidays();

        return holidays.some(holiday => {
            const holidayDate = new Date(holiday.date);
            return holidayDate.toDateString() === date.toDateString();
        });
    } catch (error) {
        console.error('Error checking holiday:', error);
        return false;
    }
};

export const getHolidayTypeLabel = (type) => {
    switch (type) {
        case HOLIDAY_TYPES.PUBLIC:
            return 'Public Holiday';
        case HOLIDAY_TYPES.RESTRICTED:
            return 'Restricted Holiday';
        case HOLIDAY_TYPES.COMPANY:
            return 'Company Holiday';
        case HOLIDAY_TYPES.NATIONAL:
            return 'National Holiday';
        case HOLIDAY_TYPES.STATE:
            return 'State Holiday';
        default:
            return type;
    }
};

export const getHolidayTypeColor = (type) => {
    switch (type) {
        case HOLIDAY_TYPES.PUBLIC:
            return 'primary';
        case HOLIDAY_TYPES.RESTRICTED:
            return 'warning';
        case HOLIDAY_TYPES.COMPANY:
            return 'success';
        case HOLIDAY_TYPES.NATIONAL:
            return 'error';
        case HOLIDAY_TYPES.STATE:
            return 'info';
        default:
            return 'default';
    }
};

export const initializeDefaultHolidays = () => {
    const currentYear = new Date().getFullYear();
    const holidays = getAllHolidays();

    if (holidays.length === 0) {
        const defaultHolidays = [
            {
                id: '1',
                title: 'New Year',
                date: `${currentYear}-01-01`,
                type: HOLIDAY_TYPES.PUBLIC,
                description: 'New Year Celebration',
                createdAt: new Date().toISOString(),
                createdBy: 'system'
            },
            {
                id: '2',
                title: 'Republic Day',
                date: `${currentYear}-01-26`,
                type: HOLIDAY_TYPES.NATIONAL,
                description: 'Republic Day of India',
                createdAt: new Date().toISOString(),
                createdBy: 'system'
            },
            {
                id: '3',
                title: 'Holi',
                date: `${currentYear}-03-25`,
                type: HOLIDAY_TYPES.PUBLIC,
                description: 'Festival of Colors',
                createdAt: new Date().toISOString(),
                createdBy: 'system'
            },
            {
                id: '4',
                title: 'Independence Day',
                date: `${currentYear}-08-15`,
                type: HOLIDAY_TYPES.NATIONAL,
                description: 'Independence Day of India',
                createdAt: new Date().toISOString(),
                createdBy: 'system'
            },
            {
                id: '5',
                title: 'Diwali',
                date: `${currentYear}-10-24`,
                type: HOLIDAY_TYPES.PUBLIC,
                description: 'Festival of Lights',
                createdAt: new Date().toISOString(),
                createdBy: 'system'
            },
            {
                id: '6',
                title: 'Christmas',
                date: `${currentYear}-12-25`,
                type: HOLIDAY_TYPES.PUBLIC,
                description: 'Christmas Celebration',
                createdAt: new Date().toISOString(),
                createdBy: 'system'
            }
        ];

        saveHolidays(defaultHolidays);
    }
};


export const getUpcomingHolidays = (limit = 3) => {
    try {
        const holidays = getAllHolidays();
        const today = new Date();

        const upcoming = holidays
            .filter(holiday => {
                const holidayDate = new Date(holiday.date);
                return holidayDate >= today;
            })
            .sort((a, b) => new Date(a.date) - new Date(b.date))
            .slice(0, limit);

        return upcoming;
    } catch (error) {
        console.error('Error getting upcoming holidays:', error);
        return [];
    }
};

export const getHolidayBadgeCount = () => {
    try {
        const holidays = getAllHolidays();
        const today = new Date();
        const sevenDaysFromNow = new Date();
        sevenDaysFromNow.setDate(today.getDate() + 7);

        const upcomingHolidays = holidays.filter(holiday => {
            const holidayDate = new Date(holiday.date);
            return holidayDate >= today && holidayDate <= sevenDaysFromNow;
        });

        return upcomingHolidays.length;
    } catch (error) {
        console.error('Error getting holiday badge count:', error);
        return 0;
    }
};