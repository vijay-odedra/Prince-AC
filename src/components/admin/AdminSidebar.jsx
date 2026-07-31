import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
    LayoutDashboard,
    Kanban,
    Wrench,
    Calendar,
    Receipt,
    Package,
    Users,
    BarChart3,
    ChevronRight
} from 'lucide-react';

export default function AdminSidebar({ isMobileOpen, closeMobileSidebar }) {
    const { adminUser } = useAuth();
    const role = adminUser?.role || 'admin';

    // Navigation items with role permissions
    const navItems = [
        {
            path: '/admin/dashboard',
            label: 'Dashboard',
            icon: LayoutDashboard,
            roles: ['admin', 'office_staff'],
        },
        {
            path: '/admin/leads',
            label: 'Leads Pipeline',
            icon: Kanban,
            roles: ['admin', 'office_staff'],
        },
        {
            path: '/admin/technicians',
            label: 'Technicians',
            icon: Wrench,
            roles: ['admin', 'office_staff'],
        },
        {
            path: '/admin/schedule',
            label: 'Schedule',
            icon: Calendar,
            roles: ['admin', 'office_staff', 'technician'],
        },
        {
            path: '/admin/billing',
            label: 'Billing (ERP)',
            icon: Receipt,
            roles: ['admin', 'office_staff'],
        },
        {
            path: '/admin/inventory',
            label: 'Inventory',
            icon: Package,
            roles: ['admin', 'office_staff'],
        },
        {
            path: '/admin/staff',
            label: 'Staff & Salary',
            icon: Users,
            roles: ['admin', 'office_staff', 'technician'],
        },
        {
            path: '/admin/reports',
            label: 'Reports',
            icon: BarChart3,
            roles: ['admin', 'office_staff'],
        },
    ];

    const filteredNavItems = navItems.filter(item => item.roles.includes(role));

    return (
        <>
            {/* Mobile Backdrop Overlay */}
            {isMobileOpen && (
                <div
                    className="admin-sidebar-backdrop"
                    onClick={closeMobileSidebar}
                    aria-hidden="true"
                />
            )}

            <aside className={`admin-sidebar ${isMobileOpen ? 'open' : ''}`}>
                {/* BRAND HEADER */}
                <div className="sidebar-brand">
                    <div className="brand-logo-icon">
                        <span>P</span>
                    </div>
                    <div className="brand-text">
                        <span className="brand-title">PRINCE AC</span>
                        <span className="brand-subtitle">ADMIN & ERP SYSTEM</span>
                    </div>
                </div>

                {/* NAVIGATION LIST */}
                <div className="sidebar-menu-wrapper">
                    <div className="sidebar-section-label">MAIN MODULES</div>
                    <nav className="sidebar-nav">
                        {filteredNavItems.map((item) => {
                            const Icon = item.icon;
                            return (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    onClick={closeMobileSidebar}
                                    className={({ isActive }) =>
                                        `sidebar-link ${isActive ? 'active' : ''}`
                                    }
                                >
                                    <div className="link-content">
                                        <Icon size={18} className="link-icon" />
                                        <span className="link-label">{item.label}</span>
                                    </div>
                                    <ChevronRight size={14} className="link-arrow" />
                                </NavLink>
                            );
                        })}
                    </nav>
                </div>

                {/* FOOTER USER SUMMARY */}
                <div className="sidebar-user-footer">
                    <div className="user-avatar-circle">
                        {adminUser?.name ? adminUser.name.charAt(0).toUpperCase() : 'A'}
                    </div>
                    <div className="user-info-text">
                        <span className="user-name-label">{adminUser?.name || 'Administrator'}</span>
                        <span className="user-role-badge">
                            {role.replace('_', ' ').toUpperCase()}
                        </span>
                    </div>
                </div>
            </aside>
        </>
    );
}
