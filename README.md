# Employee Management System - Frontend Assignment

## 📋 Project Overview
A comprehensive Employee Management System built with Next.js that provides role-based dashboards and core HR workflows.

## 👥 User Roles
1. **Admin/Owner**
2. **Team Lead**
3. **Employee**
4. **HR**

## 🚀 Features
### ✅ Completed Features
- **Authentication System** - Role-based login
- **Dashboard Views** - Different for each role
- **Attendance Management** - Check-in/out, monthly view
- **Leave Management** - Apply, approve, reject leaves
- **Holiday Calendar** - Company holidays view
- **Salary Management** - Monthly breakdown view

## 🛠️ Tech Stack
- **Framework:** Next.js 14 (App Router)
- **UI Library:** Material-UI v5
- **State Management:** React Hooks
- **Language:** JavaScript


## 🚀 Quick Start
```bash
# 1. Clone repository
git clone <your-repo-url>
cd employee-management-system

# 2. Install dependencies
npm install

# 3. Run development server
npm run dev

# 4. Open browser
http://localhost:3000
```

## 📱 Key Routes
- **Login:** `/login`
- **Admin Dashboard:** `/admin/dashboard`
- **Employee Dashboard:** `/employee/dashboard`
- **HR Dashboard:** `/hr/dashboard`
- **Calendar View:** `/view-calendar`

## 🎨 Design
- **Color Scheme:** Material-UI default with role-based accents
- **Components:** Reusable MUI components
- **Responsive:** Mobile-first design

## 📊 Data Flow
- **Leave Workflow:** Employee → Team Lead → Admin
- **Attendance:** Check-in → Work hours → Check-out
- **Holidays:** Admin adds → All users view