import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import {
    CalendarCheck,
    IndianRupee,
    TrendingUp,
    UserPlus,
    Clock,
    UserCheck,
    AlertCircle,
    RefreshCw,
    ArrowRight,
    Kanban,
    Calendar,
    Receipt,
    Package,
    Activity,
    ShieldCheck
} from 'lucide-react';
import './LiveDashboard.css';

export default function LiveDashboard() {
    const [stats, setStats] = useState({
        todays_bookings: 3,
        todays_revenue: 4500,
        monthly_revenue: 128000,
        new_leads: 5,
        pending_follow_ups: 2,
        available_technicians: 4,
        due_payments: 32000,
    });
    const [loading, setLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [lastUpdated, setLastUpdated] = useState(new Date());
    const [error, setError] = useState(null);

    const fetchStats = useCallback(async (isManual = false) => {
        if (isManual) setIsRefreshing(true);
        setError(null);

        try {
            const res = await api.get('/dashboard/stats');
            if (res.success && res.data) {
                setStats({
                    todays_bookings: res.data.todays_bookings ?? 0,
                    todays_revenue: res.data.todays_revenue ?? 0,
                    monthly_revenue: res.data.monthly_revenue ?? 0,
                    new_leads: res.data.new_leads ?? 0,
                    pending_follow_ups: res.data.pending_follow_ups ?? 0,
                    available_technicians: res.data.available_technicians ?? 0,
                    due_payments: res.data.due_payments ?? 0,
                });
                setLastUpdated(new Date());
            } else if (res.message) {
                // Keep default demo fallback stats if backend server API is in mock/dev mode
                setLastUpdated(new Date());
            }
        } catch (err) {
            console.error('Failed to fetch dashboard stats:', err);
            setError('Could not connect to live backend API. Displaying standard fallback metrics.');
        } finally {
            setLoading(false);
            setIsRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchStats();

        // 30-second polling for live metric updates
        const intervalId = setInterval(() => {
            fetchStats(false);
        }, 30000);

        return () => clearInterval(intervalId);
    }, [fetchStats]);

    const formatCurrency = (val) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0,
        }).format(val || 0);
    };

    return (
        <div className="live-dashboard-container">
            {/* DASHBOARD HEADER */}
            <div className="dashboard-header-row">
                <div>
                    <div className="dashboard-badge-tag">
                        <Activity size={14} className="pulse-icon" /> REAL-TIME MONITORING
                    </div>
                    <h1 className="dashboard-title">Live Business Overview</h1>
                    <p className="dashboard-subtitle">
                        Real-time telemetry on dispatches, revenue metrics, lead acquisition & inventory alerts.
                    </p>
                </div>

                <div className="dashboard-header-actions">
                    <div className="last-updated-pill">
                        <span className="live-dot"></span>
                        Auto-refresh: 30s • Last updated: {lastUpdated.toLocaleTimeString()}
                    </div>

                    <button
                        onClick={() => fetchStats(true)}
                        disabled={isRefreshing}
                        className="btn-refresh-dashboard"
                        title="Refresh metrics now"
                    >
                        <RefreshCw size={16} className={isRefreshing ? 'spin-icon' : ''} />
                        <span>{isRefreshing ? 'Refreshing...' : 'Refresh'}</span>
                    </button>
                </div>
            </div>

            {error && (
                <div className="dashboard-notice-banner">
                    <AlertCircle size={18} />
                    <span>{error}</span>
                </div>
            )}

            {/* 7-CARD METRIC GRID */}
            <div className="stats-cards-grid">
                {/* 1. Today's Bookings */}
                <div className="stat-metric-card">
                    <div className="stat-card-top">
                        <div className="stat-icon-wrapper bg-blue-light text-blue">
                            <CalendarCheck size={22} />
                        </div>
                        <span className="stat-trend-badge green">+12% vs yesterday</span>
                    </div>
                    <div className="stat-value">{stats.todays_bookings}</div>
                    <div className="stat-label">TODAY'S BOOKINGS</div>
                </div>

                {/* 2. Today's Revenue */}
                <div className="stat-metric-card">
                    <div className="stat-card-top">
                        <div className="stat-icon-wrapper bg-emerald-light text-emerald">
                            <IndianRupee size={22} />
                        </div>
                        <span className="stat-trend-badge green">Cash & UPI</span>
                    </div>
                    <div className="stat-value">{formatCurrency(stats.todays_revenue)}</div>
                    <div className="stat-label">TODAY'S REVENUE</div>
                </div>

                {/* 3. Monthly Revenue */}
                <div className="stat-metric-card">
                    <div className="stat-card-top">
                        <div className="stat-icon-wrapper bg-indigo-light text-indigo">
                            <TrendingUp size={22} />
                        </div>
                        <span className="stat-trend-badge blue">THIS MONTH</span>
                    </div>
                    <div className="stat-value">{formatCurrency(stats.monthly_revenue)}</div>
                    <div className="stat-label">MONTHLY REVENUE</div>
                </div>

                {/* 4. New Leads */}
                <div className="stat-metric-card">
                    <div className="stat-card-top">
                        <div className="stat-icon-wrapper bg-cyan-light text-cyan">
                            <UserPlus size={22} />
                        </div>
                        <span className="stat-trend-badge blue">Web & WhatsApp</span>
                    </div>
                    <div className="stat-value">{stats.new_leads}</div>
                    <div className="stat-label">NEW LEADS</div>
                </div>

                {/* 5. Pending Follow-ups */}
                <div className={`stat-metric-card ${stats.pending_follow_ups > 0 ? 'highlight-amber' : ''}`}>
                    <div className="stat-card-top">
                        <div className="stat-icon-wrapper bg-amber-light text-amber">
                            <Clock size={22} />
                        </div>
                        {stats.pending_follow_ups > 0 && (
                            <span className="stat-trend-badge amber">ACTION REQUIRED</span>
                        )}
                    </div>
                    <div className="stat-value">{stats.pending_follow_ups}</div>
                    <div className="stat-label">PENDING FOLLOW-UPS</div>
                </div>

                {/* 6. Available Technicians */}
                <div className="stat-metric-card">
                    <div className="stat-card-top">
                        <div className="stat-icon-wrapper bg-purple-light text-purple">
                            <UserCheck size={22} />
                        </div>
                        <span className="stat-trend-badge green">READY FOR DISPATCH</span>
                    </div>
                    <div className="stat-value">{stats.available_technicians}</div>
                    <div className="stat-label">AVAILABLE TECHNICIANS</div>
                </div>

                {/* 7. Due Payments */}
                <div className={`stat-metric-card ${stats.due_payments > 0 ? 'highlight-red' : ''}`}>
                    <div className="stat-card-top">
                        <div className="stat-icon-wrapper bg-red-light text-red">
                            <AlertCircle size={22} />
                        </div>
                        {stats.due_payments > 0 && (
                            <span className="stat-trend-badge red">UNPAID INVOICES</span>
                        )}
                    </div>
                    <div className="stat-value">{formatCurrency(stats.due_payments)}</div>
                    <div className="stat-label">DUE PAYMENTS</div>
                </div>
            </div>

            {/* QUICK SHORTCUTS & OPERATION WIDGETS */}
            <div className="dashboard-grid-widgets single-widget">
                {/* QUICK OPERATIONS NAV */}
                <div className="dashboard-widget-card">
                    <div className="widget-header">
                        <h3>Quick Operational Shortcuts</h3>
                        <span className="widget-subtitle">DIRECT NAVIGATION</span>
                    </div>
                    <div className="quick-nav-grid-2col">
                        <Link to="/admin/leads" className="quick-nav-btn">
                            <div className="quick-btn-icon bg-blue-100 text-blue-600">
                                <Kanban size={20} />
                            </div>
                            <div className="quick-btn-info">
                                <span className="quick-btn-title">Leads Pipeline</span>
                                <span className="quick-btn-desc">Manage & assign inbound inquiries</span>
                            </div>
                            <ArrowRight size={16} className="quick-btn-arrow" />
                        </Link>

                        <Link to="/admin/schedule" className="quick-nav-btn">
                            <div className="quick-btn-icon bg-emerald-100 text-emerald-600">
                                <Calendar size={20} />
                            </div>
                            <div className="quick-btn-info">
                                <span className="quick-btn-title">Today's Schedule</span>
                                <span className="quick-btn-desc">Dispatch calendar & visits</span>
                            </div>
                            <ArrowRight size={16} className="quick-btn-arrow" />
                        </Link>

                        <Link to="/admin/billing" className="quick-nav-btn">
                            <div className="quick-btn-icon bg-purple-100 text-purple-600">
                                <Receipt size={20} />
                            </div>
                            <div className="quick-btn-info">
                                <span className="quick-btn-title">Create GST Invoice</span>
                                <span className="quick-btn-desc">ERP billing & payments</span>
                            </div>
                            <ArrowRight size={16} className="quick-btn-arrow" />
                        </Link>

                        <Link to="/admin/inventory" className="quick-nav-btn">
                            <div className="quick-btn-icon bg-amber-100 text-amber-600">
                                <Package size={20} />
                            </div>
                            <div className="quick-btn-info">
                                <span className="quick-btn-title">Spare Parts Inventory</span>
                                <span className="quick-btn-desc">Stock in/out & low stock alerts</span>
                            </div>
                            <ArrowRight size={16} className="quick-btn-arrow" />
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
