'use client';

export const LEAVE_TYPES = {
    CASUAL: 'casual',
    EMERGENCY: 'emergency',
    SICK: 'sick',
    ANNUAL: 'annual'
};

export const LEAVE_STATUS = {
    PENDING: 'PENDING',           
    HR_APPROVED: 'HR_APPROVED',  
    HR_REJECTED: 'HR_REJECTED',  
    TL_APPROVED: 'TL_APPROVED',  
    TL_REJECTED: 'TL_REJECTED',   
    ADMIN_APPROVED: 'ADMIN_APPROVED', 
    ADMIN_REJECTED: 'ADMIN_REJECTED', 
    CANCELLED: 'CANCELLED'        
};

export const getCurrentUser = () => {
    if (typeof window !== 'undefined') {
        const userStr = localStorage.getItem('currentUser');
        return userStr ? JSON.parse(userStr) : null;
    }
    return null;
};

export const getAllEmployees = () => {
    try {
        const { DEMO_USERS } = require('@/utils/constants');
        if (typeof window !== 'undefined') {
            const addedEmployees = JSON.parse(localStorage.getItem('employees') || '[]');
            return [...DEMO_USERS, ...addedEmployees];
        }
        return DEMO_USERS;
    } catch (error) {
        console.error('Error getting employees:', error);
        return [];
    }
};

export const getEmployeeById = (employeeId) => {
    const allEmployees = getAllEmployees();
    return allEmployees.find(emp => emp.id === employeeId) || null;
};

export const getAllLeaves = () => {
    if (typeof window !== 'undefined') {
        try {
            const leaves = JSON.parse(localStorage.getItem('leaves') || '{}');
            const allLeaves = [];
            Object.keys(leaves).forEach(employeeId => {
                if (leaves[employeeId] && Array.isArray(leaves[employeeId])) {
                    leaves[employeeId].forEach(leave => {
                        allLeaves.push({
                            ...leave,
                            employeeId
                        });
                    });
                }
            });
            return allLeaves;
        } catch (error) {
            console.error('Error getting leaves:', error);
            return [];
        }
    }
    return [];
};

export const getEmployeeLeaves = (employeeId) => {
    const allLeaves = getAllLeaves();
    return allLeaves.filter(leave => leave.employeeId === employeeId);
};

export const getLeaveStats = (employeeId) => {
    const leaves = getEmployeeLeaves(employeeId);

    const stats = {
        available: 20, 
        totalUsed: leaves.filter(l =>
            l.status === LEAVE_STATUS.ADMIN_APPROVED 
        ).length,
        pending: leaves.filter(l =>
            l.status === LEAVE_STATUS.PENDING ||
            l.status === LEAVE_STATUS.HR_APPROVED ||
            l.status === LEAVE_STATUS.TL_APPROVED
        ).length,
        approved: leaves.filter(l =>
            l.status === LEAVE_STATUS.ADMIN_APPROVED
        ).length,
        rejected: leaves.filter(l =>
            l.status === LEAVE_STATUS.ADMIN_REJECTED ||
            l.status === LEAVE_STATUS.HR_REJECTED ||
            l.status === LEAVE_STATUS.TL_REJECTED
        ).length
    };

    stats.available = Math.max(0, stats.available - stats.totalUsed);
    return stats;
};

export const applyForLeave = (employeeId, leaveData, currentUser = null) => {
    if (!currentUser) {
        currentUser = getCurrentUser();
    }

    try {
        const employee = getEmployeeById(employeeId);
        if (!employee) {
            return { success: false, message: 'Employee not found' };
        }

        const allLeaves = JSON.parse(localStorage.getItem('leaves') || '{}');

        if (!allLeaves[employeeId]) {
            allLeaves[employeeId] = [];
        }

        const startDate = new Date(leaveData.startDate);
        const endDate = new Date(leaveData.endDate);
        const days = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;

        const newLeave = {
            id: `leave_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            ...leaveData,
            days: days,
            employeeId: employeeId,
            employeeName: employee.name,
            employeeDepartment: employee.department,
            teamLeadId: employee.teamLead || null,
            isHRLeave: currentUser.role === 'hr',
            status: LEAVE_STATUS.PENDING, 
            currentApprover: 'hr', 
            appliedDate: new Date().toISOString().split('T')[0],
            createdAt: new Date().toISOString(),
            approvalHistory: [{
                action: 'APPLIED',
                byId: currentUser.id,
                byName: currentUser.name,
                byRole: currentUser.role,
                timestamp: new Date().toISOString(),
                remarks: 'Leave application submitted'
            }]
        };

        allLeaves[employeeId].push(newLeave);
        localStorage.setItem('leaves', JSON.stringify(allLeaves));

        console.log('Leave applied successfully:', newLeave);
        return { success: true, message: 'Leave applied successfully', leave: newLeave };
    } catch (error) {
        console.error('Error applying leave:', error);
        return { success: false, message: 'Error applying leave' };
    }
};

export const updateLeaveStatus = (approverId, leaveId, newStatus, remarks = '', currentUser = null) => {
    if (!currentUser) {
        currentUser = getCurrentUser();
    }

    try {
        const allLeaves = JSON.parse(localStorage.getItem('leaves') || '{}');

        let foundLeave = null;
        let employeeId = null;
        let leaveIndex = -1;

        Object.keys(allLeaves).forEach(empId => {
            if (allLeaves[empId] && Array.isArray(allLeaves[empId])) {
                const index = allLeaves[empId].findIndex(l => l.id === leaveId);
                if (index !== -1) {
                    employeeId = empId;
                    leaveIndex = index;
                    foundLeave = allLeaves[empId][index];
                }
            }
        });

        if (!foundLeave) {
            return { success: false, message: 'Leave not found' };
        }

        const employee = getEmployeeById(employeeId);
        const approverRole = currentUser.role;
        const isTeamLead = currentUser.subRole === 'Team Lead';

        console.log('Updating leave:', {
            approverRole,
            isTeamLead,
            currentStatus: foundLeave.status,
            newStatus,
            employeeId,
            isHRLeave: foundLeave.isHRLeave,
            employee
        });

        if ([LEAVE_STATUS.ADMIN_APPROVED, LEAVE_STATUS.ADMIN_REJECTED, LEAVE_STATUS.CANCELLED].includes(foundLeave.status)) {
            return { success: false, message: 'Leave is already finalized' };
        }

        if (approverRole === 'hr') {
            if (foundLeave.status !== LEAVE_STATUS.PENDING) {
                return { success: false, message: 'Leave is not in pending state for HR' };
            }

            if (foundLeave.isHRLeave) {
                if (newStatus === LEAVE_STATUS.HR_APPROVED) {
                    allLeaves[employeeId][leaveIndex].status = LEAVE_STATUS.HR_APPROVED;
                    allLeaves[employeeId][leaveIndex].currentApprover = 'admin';
                } else if (newStatus === LEAVE_STATUS.HR_REJECTED) {
                    allLeaves[employeeId][leaveIndex].status = LEAVE_STATUS.HR_REJECTED;
                    allLeaves[employeeId][leaveIndex].currentApprover = 'final';
                }
            } else {
                if (newStatus === LEAVE_STATUS.HR_APPROVED) {
                    if (employee && employee.teamLead) {
                        allLeaves[employeeId][leaveIndex].status = LEAVE_STATUS.HR_APPROVED;
                        allLeaves[employeeId][leaveIndex].currentApprover = 'team_lead';
                    } else {
                        allLeaves[employeeId][leaveIndex].status = LEAVE_STATUS.HR_APPROVED;
                        allLeaves[employeeId][leaveIndex].currentApprover = 'admin';
                    }
                } else if (newStatus === LEAVE_STATUS.HR_REJECTED) {
                    allLeaves[employeeId][leaveIndex].status = LEAVE_STATUS.HR_REJECTED;
                    allLeaves[employeeId][leaveIndex].currentApprover = 'final';
                } else {
                    return { success: false, message: 'Invalid action for HR' };
                }
            }
        }
        else if (isTeamLead && approverRole === 'employee') {
            if (foundLeave.status !== LEAVE_STATUS.HR_APPROVED) {
                return { success: false, message: 'Leave is not approved by HR yet' };
            }

            if (!employee || !employee.teamLead || employee.teamLead !== approverId) {
                return { success: false, message: 'Not authorized to approve this leave' };
            }

            if (newStatus === LEAVE_STATUS.TL_APPROVED) {
                allLeaves[employeeId][leaveIndex].status = LEAVE_STATUS.TL_APPROVED;
                allLeaves[employeeId][leaveIndex].currentApprover = 'admin';
            } else if (newStatus === LEAVE_STATUS.TL_REJECTED) {
                allLeaves[employeeId][leaveIndex].status = LEAVE_STATUS.TL_REJECTED;
                allLeaves[employeeId][leaveIndex].currentApprover = 'final';
            } else {
                return { success: false, message: 'Invalid action for Team Lead' };
            }
        }
        else if (approverRole === 'owner') {
            console.log('Admin trying to process leave:', {
                currentStatus: foundLeave.status,
                isHRLeave: foundLeave.isHRLeave,
                hasTeamLead: employee ? employee.teamLead : null
            });

            const isHRLeavePending = foundLeave.isHRLeave && foundLeave.status === LEAVE_STATUS.PENDING;
            const isHRLeaveApproved = foundLeave.isHRLeave && foundLeave.status === LEAVE_STATUS.HR_APPROVED;
            const isTLApprovedForAdmin = foundLeave.status === LEAVE_STATUS.TL_APPROVED;
            const isHRApprovedNoTeamLead = foundLeave.status === LEAVE_STATUS.HR_APPROVED &&
                (!employee || !employee.teamLead);

            const canAdminProcess = isHRLeavePending ||
                isHRLeaveApproved ||
                isTLApprovedForAdmin ||
                isHRApprovedNoTeamLead;

            console.log('Admin processing check:', {
                canAdminProcess,
                isHRLeavePending,
                isHRLeaveApproved,
                isTLApprovedForAdmin,
                isHRApprovedNoTeamLead
            });

            if (!canAdminProcess) {
                return {
                    success: false,
                    message: `Leave is not ready for final approval. Current status: ${foundLeave.status}, isHRLeave: ${foundLeave.isHRLeave}, hasTeamLead: ${employee ? employee.teamLead : 'no employee data'}`
                };
            }

            if (isHRLeavePending || isHRLeaveApproved) {
                if (newStatus === LEAVE_STATUS.ADMIN_APPROVED) {
                    allLeaves[employeeId][leaveIndex].status = LEAVE_STATUS.ADMIN_APPROVED;
                    allLeaves[employeeId][leaveIndex].currentApprover = 'final';
                } else if (newStatus === LEAVE_STATUS.ADMIN_REJECTED) {
                    allLeaves[employeeId][leaveIndex].status = LEAVE_STATUS.ADMIN_REJECTED;
                    allLeaves[employeeId][leaveIndex].currentApprover = 'final';
                } else {
                    return { success: false, message: 'Invalid action for Admin on HR leave' };
                }
            } else {
                if (newStatus === LEAVE_STATUS.ADMIN_APPROVED) {
                    allLeaves[employeeId][leaveIndex].status = LEAVE_STATUS.ADMIN_APPROVED;
                    allLeaves[employeeId][leaveIndex].currentApprover = 'final';
                } else if (newStatus === LEAVE_STATUS.ADMIN_REJECTED) {
                    allLeaves[employeeId][leaveIndex].status = LEAVE_STATUS.ADMIN_REJECTED;
                    allLeaves[employeeId][leaveIndex].currentApprover = 'final';
                } else {
                    return { success: false, message: 'Invalid action for Admin' };
                }
            }
        } else {
            return { success: false, message: 'Not authorized' };
        }

        if (!allLeaves[employeeId][leaveIndex].approvalHistory) {
            allLeaves[employeeId][leaveIndex].approvalHistory = [];
        }

        allLeaves[employeeId][leaveIndex].approvalHistory.push({
            action: newStatus,
            byId: approverId,
            byName: currentUser.name,
            byRole: currentUser.role === 'employee' && currentUser.subRole === 'Team Lead' ? 'Team Lead' : currentUser.role,
            remarks: remarks,
            timestamp: new Date().toISOString()
        });

        allLeaves[employeeId][leaveIndex].lastModified = new Date().toISOString();

        localStorage.setItem('leaves', JSON.stringify(allLeaves));

        console.log('Leave status updated successfully:', allLeaves[employeeId][leaveIndex]);
        return { success: true, message: 'Leave status updated successfully' };
    } catch (error) {
        console.error('Error updating leave status:', error);
        return { success: false, message: 'Error updating leave status' };
    }
};

export const getPendingLeavesForAdmin = () => {
    const allLeaves = getAllLeaves();

    return allLeaves.filter(leave => {
        const employee = getEmployeeById(leave.employeeId);

        const isTLApproved = leave.status === LEAVE_STATUS.TL_APPROVED;
        const isHRApprovedNoTeamLead = leave.status === LEAVE_STATUS.HR_APPROVED && (!employee || !employee.teamLead);
        const isHRLeavePending = leave.isHRLeave && leave.status === LEAVE_STATUS.PENDING;
        const isHRLeaveApproved = leave.isHRLeave && leave.status === LEAVE_STATUS.HR_APPROVED;

        const shouldShow = isTLApproved || isHRApprovedNoTeamLead || isHRLeavePending || isHRLeaveApproved;

        if (shouldShow) {
            console.log('Admin pending leave:', {
                employeeName: employee ? employee.name : 'Unknown',
                status: leave.status,
                isHRLeave: leave.isHRLeave,
                hasTeamLead: employee ? employee.teamLead : null,
                show: shouldShow
            });
        }

        return shouldShow;
    });
};

export const getPendingLeavesForHR = () => {
    const currentUser = getCurrentUser();
    const allLeaves = getAllLeaves();

    return allLeaves.filter(leave => {
        return leave.status === LEAVE_STATUS.PENDING &&
            !leave.isHRLeave;
    });
};

export const getPendingLeavesForTeamLead = (teamLeadId) => {
    const allLeaves = getAllLeaves();

    return allLeaves.filter(leave => {
        const employee = getEmployeeById(leave.employeeId);
        return leave.status === LEAVE_STATUS.HR_APPROVED &&
            employee &&
            employee.teamLead === teamLeadId;
    });
};

export const getLeaveTypeLabel = (type) => {
    const labels = {
        'casual': 'Casual Leave',
        'sick': 'Sick Leave',
        'emergency': 'Emergency Leave',
        'annual': 'Annual Leave'
    };
    return labels[type] || (type ? type.charAt(0).toUpperCase() + type.slice(1) + ' Leave' : 'Unknown Leave');
};

export const getLeaveStatusLabel = (leave) => {
    if (!leave) return 'Unknown';

    switch (leave.status) {
        case LEAVE_STATUS.PENDING:
            return leave.isHRLeave ? 'Pending (HR Leave)' : 'Pending HR Approval';
        case LEAVE_STATUS.HR_APPROVED:
            return leave.isHRLeave ? 'HR Approved (Pending Admin)' : 'Approved by HR';
        case LEAVE_STATUS.HR_REJECTED:
            return 'Rejected by HR';
        case LEAVE_STATUS.TL_APPROVED:
            return 'Approved by Team Lead';
        case LEAVE_STATUS.TL_REJECTED:
            return 'Rejected by Team Lead';
        case LEAVE_STATUS.ADMIN_APPROVED:
            return 'Approved by Admin';
        case LEAVE_STATUS.ADMIN_REJECTED:
            return 'Rejected by Admin';
        case LEAVE_STATUS.CANCELLED:
            return 'Cancelled';
        default:
            return leave.status || 'Unknown';
    }
};

export const getLeaveStatusColor = (status) => {
    switch (status) {
        case LEAVE_STATUS.ADMIN_APPROVED:
            return 'success';
        case LEAVE_STATUS.HR_APPROVED:
        case LEAVE_STATUS.TL_APPROVED:
            return 'info';
        case LEAVE_STATUS.PENDING:
            return 'warning';
        case LEAVE_STATUS.HR_REJECTED:
        case LEAVE_STATUS.TL_REJECTED:
        case LEAVE_STATUS.ADMIN_REJECTED:
            return 'error';
        default:
            return 'default';
    }
};

export const getTeamMembers = (teamLeadId) => {
    const allEmployees = getAllEmployees();
    return allEmployees.filter(emp =>
        emp.teamLead === teamLeadId &&
        emp.id !== teamLeadId
    );
};

export const isTeamLead = (employeeId) => {
    const employee = getEmployeeById(employeeId);
    return employee && employee.subRole === 'Team Lead';
};

export const getTeamLeadName = (employeeId) => {
    const employee = getEmployeeById(employeeId);
    if (!employee || !employee.teamLead) return 'No Team Lead';

    const teamLead = getEmployeeById(employee.teamLead);
    return teamLead ? teamLead.name : 'Unknown Team Lead';
};