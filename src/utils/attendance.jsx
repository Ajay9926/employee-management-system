export const ATTENDANCE_STATUS = {
    PRESENT: 'present',
    ABSENT: 'absent',
    HALF_DAY: 'half_day',
    LEAVE: 'leave',
    HOLIDAY: 'holiday'
};

export const getTodayDate = () => {
    return new Date().toISOString().split('T')[0];
};

export const getCurrentTime = () => {
    const now = new Date();
    return now.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
    });
};

export const getEmployeeAttendance = (employeeId) => {
    if (typeof window !== 'undefined') {
        const allAttendance = JSON.parse(localStorage.getItem('attendance') || '{}');
        return allAttendance[employeeId] || {};
    }
    return {};
};

export const markAttendance = (employeeId, status, inTime = null, outTime = null) => {
    if (typeof window !== 'undefined') {
        const today = getTodayDate();
        const allAttendance = JSON.parse(localStorage.getItem('attendance') || '{}');

        if (!allAttendance[employeeId]) {
            allAttendance[employeeId] = {};
        }

        const todayRecord = allAttendance[employeeId][today];

        allAttendance[employeeId][today] = {
            ...todayRecord,
            status,
            ...(inTime && { inTime }),
            ...(outTime && { outTime }),
            date: today,
            timestamp: new Date().toISOString()
        };

        localStorage.setItem('attendance', JSON.stringify(allAttendance));
        return true;
    }
    return false;
};

export const getTodayAttendance = (employeeId) => {
    const today = getTodayDate();
    const attendance = getEmployeeAttendance(employeeId);
    return attendance[today] || null;
};

export const getAttendanceStats = (employeeId) => {
    const attendance = getEmployeeAttendance(employeeId);
    const entries = Object.values(attendance);

    const stats = {
        totalDays: entries.length,
        present: entries.filter(e => e.status === ATTENDANCE_STATUS.PRESENT).length,
        absent: entries.filter(e => e.status === ATTENDANCE_STATUS.ABSENT).length,
        halfDays: entries.filter(e => e.status === ATTENDANCE_STATUS.HALF_DAY).length,
        leaves: entries.filter(e => e.status === ATTENDANCE_STATUS.LEAVE).length
    };

    stats.attendancePercentage = stats.totalDays > 0
        ? Math.round((stats.present / stats.totalDays) * 100)
        : 0;

    return stats;
};

export const getMonthlyAttendance = (employeeId, year = null, month = null) => {
    const attendance = getEmployeeAttendance(employeeId);
    const now = new Date();
    const currentYear = year || now.getFullYear();
    const currentMonth = month || now.getMonth() + 1;

    const monthlyData = {};

    Object.keys(attendance).forEach(date => {
        const [y, m, d] = date.split('-').map(Number);

        if (y === currentYear && m === currentMonth) {
            monthlyData[d] = attendance[date];
        }
    });

    const daysInMonth = new Date(currentYear, currentMonth, 0).getDate();

    const calendar = [];
    for (let day = 1; day <= daysInMonth; day++) {
        const dateKey = `${currentYear}-${String(currentMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const dayData = monthlyData[day] || {
            date: dateKey,
            status: ATTENDANCE_STATUS.ABSENT,
            inTime: null,
            outTime: null
        };

        calendar.push({
            day,
            date: dateKey,
            ...dayData
        });
    }

    return calendar;
};

export const getAllAttendance = () => {
    try {
        const attendance = JSON.parse(localStorage.getItem('employee_attendance') || '[]');
        return attendance;
    } catch (error) {
        console.error('Error getting all attendance:', error);
        return [];
    }
};