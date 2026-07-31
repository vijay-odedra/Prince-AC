import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import AdminSidebar from './AdminSidebar';
import AdminTopbar from './AdminTopbar';
import './AdminLayout.css';

export default function AdminLayout({ children }) {
    const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

    const toggleMobileSidebar = () => {
        setIsMobileSidebarOpen((prev) => !prev);
    };

    const closeMobileSidebar = () => {
        setIsMobileSidebarOpen(false);
    };

    return (
        <div className="admin-layout-root">
            <AdminSidebar
                isMobileOpen={isMobileSidebarOpen}
                closeMobileSidebar={closeMobileSidebar}
            />

            <div className="admin-main-wrapper">
                <AdminTopbar onToggleMobileSidebar={toggleMobileSidebar} />

                <main className="admin-content-area">
                    {children ? children : <Outlet />}
                </main>
            </div>
        </div>
    );
}
