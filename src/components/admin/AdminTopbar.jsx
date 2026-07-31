import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Menu, LogOut, ShieldCheck, UserCheck, ShieldAlert, ExternalLink } from 'lucide-react';

export default function AdminTopbar({ onToggleMobileSidebar }) {
    const { adminUser, adminLogout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        adminLogout();
        navigate('/login');
    };

    const getRoleBadge = (role) => {
        switch (role) {
            case 'admin':
                return { label: 'SUPER ADMIN', bg: 'bg-blue-100 text-blue-800 border-blue-200', icon: ShieldCheck };
            case 'office_staff':
                return { label: 'OFFICE STAFF', bg: 'bg-emerald-100 text-emerald-800 border-emerald-200', icon: UserCheck };
            case 'technician':
                return { label: 'FIELD TECHNICIAN', bg: 'bg-amber-100 text-amber-800 border-amber-200', icon: ShieldAlert };
            default:
                return { label: 'STAFF ACCESS', bg: 'bg-gray-100 text-gray-800 border-gray-200', icon: ShieldCheck };
        }
    };

    const roleBadge = getRoleBadge(adminUser?.role);
    const RoleIcon = roleBadge.icon;

    return (
        <header className="admin-topbar">
            <div className="topbar-left">
                <button
                    className="mobile-toggle-btn"
                    onClick={onToggleMobileSidebar}
                    aria-label="Toggle Navigation Sidebar"
                >
                    <Menu size={20} />
                </button>
                <div className="topbar-breadcrumb">
                    <span className="topbar-brand-name">PRINCE AC</span>
                    <span className="topbar-divider">/</span>
                    <span className="topbar-current-page">MANAGEMENT SYSTEM</span>
                </div>
            </div>

            <div className="topbar-right">
                <a
                    href="/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="view-site-link"
                    title="View Customer Site"
                >
                    <span>View Customer Site</span>
                    <ExternalLink size={14} />
                </a>

                <div className="topbar-user-profile">
                    <div className={`role-badge-pill ${roleBadge.bg}`}>
                        <RoleIcon size={13} />
                        <span>{roleBadge.label}</span>
                    </div>
                    <span className="topbar-user-name">
                        {adminUser?.name || 'Administrator'}
                    </span>
                </div>

                <button
                    onClick={handleLogout}
                    className="btn-admin-logout-topbar"
                    title="Logout Admin Session"
                >
                    <LogOut size={16} />
                    <span className="logout-btn-text">Logout</span>
                </button>
            </div>
        </header>
    );
}
