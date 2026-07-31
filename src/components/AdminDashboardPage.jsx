import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';
import { ShieldCheck, Users, Wrench, CheckCircle2, Clock, Activity, LogOut } from 'lucide-react';
import './Auth.css';

export default function AdminDashboardPage() {
    const { user, logout } = useAuth();
    const [bookings, setBookings] = useState([
        { id: 'BK-1001', customer: 'Rahul Sharma', service: 'Split AC Repair', date: '2026-07-28', status: 'Pending', city: 'Rajkot' },
        { id: 'BK-1002', customer: 'Priya Patel', service: 'Cassette AC Installation', date: '2026-07-29', status: 'In Progress', city: 'Rajkot' },
        { id: 'BK-1003', customer: 'Amit Verma', service: 'Gas Refilling & Leak Repair', date: '2026-07-27', status: 'Completed', city: 'Rajkot' }
    ]);

    if (!user || user.role !== 'admin') {
        return <Navigate to="/login?redirect=/admin-dashboard" replace />;
    }

    const updateStatus = (id, newStatus) => {
        setBookings(prev => prev.map(b => b.id === id ? { ...b, status: newStatus } : b));
    };

    return (
        <div className="admin-dashboard-root">
            <div className="admin-container">
                {/* ADMIN HEADER */}
                <div className="admin-header-bar">
                    <div className="admin-title-wrap">
                        <span className="admin-badge"><ShieldCheck size={14} /> ADMIN SYSTEM CONTROL</span>
                        <h1>ADMINISTRATOR DASHBOARD</h1>
                        <p>Full access control to active bookings, customer dispatches, and service requests.</p>
                    </div>

                    <button className="btn-admin-logout" onClick={logout}>
                        <LogOut size={16} /> Logout Admin
                    </button>
                </div>

                {/* SYSTEM STATS */}
                <div className="admin-stats-grid">
                    <div className="stat-card">
                        <div className="stat-icon"><Activity size={24} color="#1685F8" /></div>
                        <div>
                            <div className="stat-num">{bookings.length}</div>
                            <div className="stat-label">Total Bookings</div>
                        </div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon"><Clock size={24} color="#F59E0B" /></div>
                        <div>
                            <div className="stat-num">{bookings.filter(b => b.status === 'Pending').length}</div>
                            <div className="stat-label">Pending Dispatch</div>
                        </div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon"><CheckCircle2 size={24} color="#10B981" /></div>
                        <div>
                            <div className="stat-num">{bookings.filter(b => b.status === 'Completed').length}</div>
                            <div className="stat-label">Completed Services</div>
                        </div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon"><Users size={24} color="#A855F7" /></div>
                        <div>
                            <div className="stat-num">150+</div>
                            <div className="stat-label">Registered Customers</div>
                        </div>
                    </div>
                </div>

                {/* BOOKINGS TABLE */}
                <div className="admin-table-container">
                    <h3><Wrench size={18} /> Active Customer Service Bookings</h3>
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Booking ID</th>
                                <th>Customer Name</th>
                                <th>Service Type</th>
                                <th>Scheduled Date</th>
                                <th>Location</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {bookings.map((item) => (
                                <tr key={item.id}>
                                    <td><strong>{item.id}</strong></td>
                                    <td>{item.customer}</td>
                                    <td>{item.service}</td>
                                    <td>{item.date}</td>
                                    <td>{item.city}</td>
                                    <td>
                                        <span className={`status-pill ${item.status.toLowerCase().replace(' ', '-')}`}>
                                            {item.status}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="table-actions">
                                            {item.status !== 'Completed' && (
                                                <button
                                                    className="btn-action-complete"
                                                    onClick={() => updateStatus(item.id, 'Completed')}
                                                >
                                                    Mark Completed
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
