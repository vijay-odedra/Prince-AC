import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ShieldAlert, ArrowLeft } from 'lucide-react';

export default function ProtectedRoute({ children, allowedRoles = [] }) {
    const { adminUser, adminToken } = useAuth();
    const location = useLocation();

    if (!adminUser || !adminToken) {
        return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />;
    }

    if (allowedRoles.length > 0 && !allowedRoles.includes(adminUser.role)) {
        return (
            <div className="p-8 max-w-2xl mx-auto my-12 bg-white rounded-2xl border border-red-100 shadow-xl text-center">
                <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <ShieldAlert size={32} />
                </div>
                <h2 className="text-2xl font-serif font-bold text-gray-900 mb-2">Access Restricted</h2>
                <p className="text-gray-600 mb-6">
                    Your role (<span className="font-semibold text-gray-800 capitalize">{adminUser.role.replace('_', ' ')}</span>) does not have permission to view this page.
                </p>
                <a
                    href="/admin/dashboard"
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition"
                >
                    <ArrowLeft size={18} /> Return to Dashboard
                </a>
            </div>
        );
    }

    return children;
}
