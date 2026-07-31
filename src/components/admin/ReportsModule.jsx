import React, { useState, useEffect, useCallback } from 'react';
import api from '../../services/api';
import {
    BarChart3,
    Users,
    Kanban,
    Package,
    Receipt,
    Briefcase,
    Search,
    FileSpreadsheet,
    Printer,
    Filter,
    TrendingUp,
    RefreshCw
} from 'lucide-react';
import './ReportsModule.css';

export default function ReportsModule() {
    // 5 Report Tabs: 'clients', 'leads', 'inventory', 'payments', 'business'
    const [activeTab, setActiveTab] = useState('clients');

    // Date Filter: 'all', 'today', 'week', 'month', 'custom'
    const [datePeriod, setDatePeriod] = useState('all');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    // Search query
    const [searchQuery, setSearchQuery] = useState('');

    // Data states
    const [reportData, setReportData] = useState({ summary: {}, data: [] });
    const [loading, setLoading] = useState(false);

    // Fetch real report data based on active tab and date filters
    const fetchReport = useCallback(async () => {
        setLoading(true);
        try {
            let endpoint = '';
            switch (activeTab) {
                case 'clients':
                    endpoint = '/reports/client-report';
                    break;
                case 'leads':
                    endpoint = '/reports/leads-report';
                    break;
                case 'inventory':
                    endpoint = '/reports/inventory-report';
                    break;
                case 'payments':
                    endpoint = '/reports/payments-report';
                    break;
                case 'business':
                    endpoint = '/reports/business-summary';
                    break;
                default:
                    endpoint = '/reports/client-report';
            }

            const params = new URLSearchParams();
            params.append('period', datePeriod);
            if (searchQuery) params.append('search', searchQuery);
            if (datePeriod === 'custom') {
                if (startDate) params.append('start_date', startDate);
                if (endDate) params.append('end_date', endDate);
            }

            const res = await api.get(`${endpoint}?${params.toString()}`);
            if (res && res.data) {
                setReportData({
                    summary: res.data.summary || {},
                    data: Array.isArray(res.data.data) ? res.data.data : []
                });
            } else {
                setReportData({ summary: {}, data: [] });
            }
        } catch (err) {
            console.error("Error fetching report data:", err);
            setReportData({ summary: {}, data: [] });
        } finally {
            setLoading(false);
        }
    }, [activeTab, datePeriod, searchQuery, startDate, endDate]);

    useEffect(() => {
        fetchReport();
    }, [fetchReport]);

    // CSV Export Handler
    const handleExportCSV = () => {
        if (!reportData.data || reportData.data.length === 0) return;

        const headers = Object.keys(reportData.data[0]);
        const csvRows = [];
        csvRows.push(headers.join(','));

        for (const row of reportData.data) {
            const values = headers.map(header => {
                const escaped = ('' + (row[header] ?? '')).replace(/"/g, '\\"');
                return `"${escaped}"`;
            });
            csvRows.push(values.join(','));
        }

        const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.setAttribute('hidden', '');
        a.setAttribute('href', url);
        a.setAttribute('download', `PrinceAC_${activeTab}_report_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    };

    // Print Handler
    const handlePrintReport = () => {
        window.print();
    };

    const formatCurr = (val) => `₹ ${Number(val || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    return (
        <div className="reports-module-container">
            {/* HEADER BAR */}
            <div className="module-header-bar print-hide">
                <div>
                    <div className="module-badge">
                        <BarChart3 size={14} /> LIVE ERP BUSINESS TELEMETRY & REPORTING
                    </div>
                    <h1 className="module-title">Business Analytics & Reports</h1>
                    <p className="module-subtitle">
                        Real-time ERP reporting suite fetching live database records for clients, inquiries, spare parts, receipts, and revenue summary.
                    </p>
                </div>

                <div className="module-header-actions">
                    <button onClick={fetchReport} className="btn-secondary-action" title="Refresh Live Database Records">
                        <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
                        <span>Refresh Data</span>
                    </button>
                    <button onClick={handleExportCSV} className="btn-secondary-action" title="Export Table as CSV File">
                        <FileSpreadsheet size={16} />
                        <span>Export Excel (CSV)</span>
                    </button>
                    <button onClick={handlePrintReport} className="btn-primary-action" title="Print Clean Business Report">
                        <Printer size={16} />
                        <span>Print Report / PDF</span>
                    </button>
                </div>
            </div>

            {/* REPORT NAVIGATION TABS (EXACTLY 5 REPORTS) */}
            <div className="reports-tab-navigation print-hide">
                <button
                    className={`report-tab-btn ${activeTab === 'clients' ? 'active' : ''}`}
                    onClick={() => setActiveTab('clients')}
                >
                    <Users size={16} />
                    <span>Client & Customer Report</span>
                </button>

                <button
                    className={`report-tab-btn ${activeTab === 'leads' ? 'active' : ''}`}
                    onClick={() => setActiveTab('leads')}
                >
                    <Kanban size={16} />
                    <span>Leads Report</span>
                </button>

                <button
                    className={`report-tab-btn ${activeTab === 'inventory' ? 'active' : ''}`}
                    onClick={() => setActiveTab('inventory')}
                >
                    <Package size={16} />
                    <span>Inventory Report</span>
                </button>

                <button
                    className={`report-tab-btn ${activeTab === 'payments' ? 'active' : ''}`}
                    onClick={() => setActiveTab('payments')}
                >
                    <Receipt size={16} />
                    <span>Payments Report</span>
                </button>

                <button
                    className={`report-tab-btn ${activeTab === 'business' ? 'active' : ''}`}
                    onClick={() => setActiveTab('business')}
                >
                    <Briefcase size={16} />
                    <span>Business Summary</span>
                </button>
            </div>

            {/* FILTER CONTROL BAR WITH WORKING DATE PERIOD BUTTONS */}
            <div className="reports-filter-bar print-hide">
                <div className="filter-group-left">
                    <span className="filter-label"><Filter size={14} /> DATE PERIOD:</span>
                    <div className="date-pills">
                        <button className={`pill-btn ${datePeriod === 'today' ? 'active' : ''}`} onClick={() => setDatePeriod('today')}>Today</button>
                        <button className={`pill-btn ${datePeriod === 'week' ? 'active' : ''}`} onClick={() => setDatePeriod('week')}>This Week</button>
                        <button className={`pill-btn ${datePeriod === 'month' ? 'active' : ''}`} onClick={() => setDatePeriod('month')}>This Month</button>
                        <button className={`pill-btn ${datePeriod === 'all' ? 'active' : ''}`} onClick={() => setDatePeriod('all')}>All Time</button>
                        <button className={`pill-btn ${datePeriod === 'custom' ? 'active' : ''}`} onClick={() => setDatePeriod('custom')}>Custom</button>
                    </div>

                    {datePeriod === 'custom' && (
                        <div className="custom-date-inputs">
                            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="date-input" />
                            <span>to</span>
                            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="date-input" />
                        </div>
                    )}
                </div>

                <div className="search-box-wrap">
                    <Search size={16} className="search-icon" />
                    <input
                        type="text"
                        placeholder="Search real report records..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="report-search-input"
                    />
                </div>
            </div>

            {/* TOP SUMMARY CARDS (DYNAMIC FROM REAL DATABASE) */}
            <div className="report-summary-cards">
                {activeTab === 'clients' && (
                    <>
                        <div className="r-card border-blue">
                            <span className="r-label">TOTAL REGISTERED CLIENTS</span>
                            <h2 className="r-val">{reportData.summary?.total_clients || 0}</h2>
                        </div>
                        <div className="r-card border-emerald">
                            <span className="r-label">TOTAL SERVICE BOOKINGS</span>
                            <h2 className="r-val text-emerald-700">{reportData.summary?.total_bookings || 0}</h2>
                        </div>
                        <div className="r-card border-purple">
                            <span className="r-label">TOTAL CLIENT REVENUE</span>
                            <h2 className="r-val text-purple-700">{formatCurr(reportData.summary?.total_revenue)}</h2>
                        </div>
                        <div className="r-card border-amber">
                            <span className="r-label">AVG SPEND / CLIENT</span>
                            <h2 className="r-val text-amber-700">{formatCurr(reportData.summary?.avg_spend)}</h2>
                        </div>
                    </>
                )}

                {activeTab === 'leads' && (
                    <>
                        <div className="r-card border-blue">
                            <span className="r-label">TOTAL INQUIRIES & LEADS</span>
                            <h2 className="r-val">{reportData.summary?.total_leads || 0}</h2>
                        </div>
                        <div className="r-card border-emerald">
                            <span className="r-label">CONVERTED / COMPLETED</span>
                            <h2 className="r-val text-emerald-700">{reportData.summary?.converted_leads || 0}</h2>
                        </div>
                        <div className="r-card border-amber">
                            <span className="r-label">PENDING FOLLOW-UPS</span>
                            <h2 className="r-val text-amber-700">{reportData.summary?.pending_leads || 0}</h2>
                        </div>
                        <div className="r-card border-purple">
                            <span className="r-label">CONVERSION RATE</span>
                            <h2 className="r-val text-purple-700">{reportData.summary?.conversion_rate || 0}%</h2>
                        </div>
                    </>
                )}

                {activeTab === 'inventory' && (
                    <>
                        <div className="r-card border-blue">
                            <span className="r-label">SPARE PART ITEMS</span>
                            <h2 className="r-val">{reportData.summary?.total_items || 0} Items</h2>
                        </div>
                        <div className="r-card border-emerald">
                            <span className="r-label">TOTAL STOCK VALUATION</span>
                            <h2 className="r-val text-emerald-700">{formatCurr(reportData.summary?.total_valuation)}</h2>
                        </div>
                        <div className="r-card border-rose">
                            <span className="r-label">LOW STOCK ALERTS</span>
                            <h2 className="r-val text-rose-600">{reportData.summary?.low_stock_count || 0} Items</h2>
                        </div>
                        <div className="r-card border-amber">
                            <span className="r-label">TOTAL UNITS IN STOCK</span>
                            <h2 className="r-val text-amber-700">{reportData.summary?.total_quantity || 0} Units</h2>
                        </div>
                    </>
                )}

                {activeTab === 'payments' && (
                    <>
                        <div className="r-card border-blue">
                            <span className="r-label">TOTAL GROSS INVOICED</span>
                            <h2 className="r-val">{formatCurr(reportData.summary?.total_invoiced)}</h2>
                        </div>
                        <div className="r-card border-emerald">
                            <span className="r-label">TOTAL COLLECTIONS (PAID)</span>
                            <h2 className="r-val text-emerald-700">{formatCurr(reportData.summary?.total_collected)}</h2>
                        </div>
                        <div className="r-card border-rose">
                            <span className="r-label">OUTSTANDING DUE BALANCES</span>
                            <h2 className="r-val text-rose-600">{formatCurr(reportData.summary?.total_outstanding)}</h2>
                        </div>
                        <div className="r-card border-purple">
                            <span className="r-label">PAID INVOICES</span>
                            <h2 className="r-val text-purple-700">{reportData.summary?.paid_invoices || 0}</h2>
                        </div>
                    </>
                )}

                {activeTab === 'business' && (
                    <>
                        <div className="r-card border-emerald">
                            <span className="r-label">NET REVENUE COLLECTED</span>
                            <h2 className="r-val text-emerald-700">{formatCurr(reportData.summary?.total_revenue)}</h2>
                        </div>
                        <div className="r-card border-rose">
                            <span className="r-label">TOTAL DUE BALANCE</span>
                            <h2 className="r-val text-rose-600">{formatCurr(reportData.summary?.outstanding_due)}</h2>
                        </div>
                        <div className="r-card border-blue">
                            <span className="r-label">COMPLETED DISPATCH JOBS</span>
                            <h2 className="r-val">{reportData.summary?.completed_jobs || 0} / {reportData.summary?.total_leads || 0}</h2>
                        </div>
                        <div className="r-card border-purple">
                            <span className="r-label">ACTIVE INVENTORY ASSETS</span>
                            <h2 className="r-val text-purple-700">{formatCurr(reportData.summary?.inventory_valuation)}</h2>
                        </div>
                    </>
                )}
            </div>

            {/* REPORT CONTENT BODY / REAL DATA TABLES */}
            <div className="report-body-card">
                <div className="report-print-header">
                    <h2>PRINCE AC — OFFICIAL ERP REPORT</h2>
                    <p>Category: <strong>{activeTab.toUpperCase()} REPORT</strong> | Date Period: <strong>{datePeriod.toUpperCase()}</strong> | Generated On: {new Date().toLocaleString()}</p>
                </div>

                {/* 1. CLIENT & CUSTOMER REPORT TABLE */}
                {activeTab === 'clients' && (
                    <table className="admin-custom-table">
                        <thead>
                            <tr>
                                <th># ID</th>
                                <th>Customer Name</th>
                                <th>Email Address</th>
                                <th>Phone Number</th>
                                <th>City</th>
                                <th>Total Bookings</th>
                                <th>Total Spent (₹)</th>
                                <th>Registration Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {(!reportData.data || reportData.data.length === 0) ? (
                                <tr>
                                    <td colSpan={8} className="text-center py-6 text-gray-500">
                                        No customer records logged for <strong>{datePeriod.toUpperCase()}</strong> filter.
                                    </td>
                                </tr>
                            ) : (
                                reportData.data.map((c, idx) => (
                                    <tr key={c.id || idx}>
                                        <td><strong>#CUS-{c.id}</strong></td>
                                        <td><strong className="text-gray-900">{c.full_name || 'Client'}</strong></td>
                                        <td>{c.email_address || '-'}</td>
                                        <td>{c.phone_number || '-'}</td>
                                        <td>{c.city || 'Rajkot'}</td>
                                        <td><span className="font-bold text-blue-800">{c.total_bookings || 0} Bookings</span></td>
                                        <td><strong className="text-emerald-700">{formatCurr(c.total_spent)}</strong></td>
                                        <td>{c.created_at ? c.created_at.split('T')[0] : '-'}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                )}

                {/* 2. LEADS REPORT TABLE */}
                {activeTab === 'leads' && (
                    <table className="admin-custom-table">
                        <thead>
                            <tr>
                                <th>Lead Ref #</th>
                                <th>Customer Name</th>
                                <th>Phone</th>
                                <th>Service Requested</th>
                                <th>Lead Source</th>
                                <th>Assigned Tech</th>
                                <th>Status</th>
                                <th>Created Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {(!reportData.data || reportData.data.length === 0) ? (
                                <tr>
                                    <td colSpan={8} className="text-center py-6 text-gray-500">
                                        No leads found in database for <strong>{datePeriod.toUpperCase()}</strong> filter.
                                    </td>
                                </tr>
                            ) : (
                                reportData.data.map((l, idx) => (
                                    <tr key={l.id || idx}>
                                        <td><strong className="font-mono text-blue-900">{l.lead_number || `LEAD-${l.id}`}</strong></td>
                                        <td><strong>{l.customer_name}</strong></td>
                                        <td>{l.phone_number}</td>
                                        <td>{l.service_type}</td>
                                        <td><span className="text-xs bg-gray-100 font-bold px-2 py-1 rounded text-gray-700">{l.source || 'Web'}</span></td>
                                        <td>{l.assigned_technician || 'Unassigned'}</td>
                                        <td>
                                            <span className={`status-pill-${(l.status || '').toLowerCase() === 'completed' || (l.status || '').toLowerCase() === 'won' ? 'present' : (l.status || '').toLowerCase() === 'scheduled' ? 'half_day' : 'absent'}`}>
                                                {(l.status || 'new').toUpperCase()}
                                            </span>
                                        </td>
                                        <td>{l.created_at ? l.created_at.split('T')[0] : '-'}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                )}

                {/* 3. INVENTORY REPORT TABLE */}
                {activeTab === 'inventory' && (
                    <table className="admin-custom-table">
                        <thead>
                            <tr>
                                <th>Item Code</th>
                                <th>Spare Part Description</th>
                                <th>Category</th>
                                <th>In Stock Qty</th>
                                <th>Min Level</th>
                                <th>Purchase Price</th>
                                <th>Selling Price</th>
                                <th>Asset Value</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {(!reportData.data || reportData.data.length === 0) ? (
                                <tr>
                                    <td colSpan={9} className="text-center py-6 text-gray-500">
                                        No inventory spare parts found for <strong>{datePeriod.toUpperCase()}</strong> filter.
                                    </td>
                                </tr>
                            ) : (
                                reportData.data.map((i, idx) => (
                                    <tr key={i.id || idx}>
                                        <td><strong className="font-mono text-xs text-blue-900">{i.item_code}</strong></td>
                                        <td><strong>{i.item_name}</strong></td>
                                        <td><span className="text-xs font-semibold text-gray-600">{i.category || 'General'}</span></td>
                                        <td><strong className={i.quantity_in_stock <= i.min_stock_level ? 'text-rose-600' : 'text-emerald-700'}>{i.quantity_in_stock} Units</strong></td>
                                        <td>{i.min_stock_level}</td>
                                        <td>{formatCurr(i.purchase_price)}</td>
                                        <td>{formatCurr(i.selling_price)}</td>
                                        <td><strong className="text-purple-700">{formatCurr(i.stock_valuation || (i.quantity_in_stock * i.purchase_price))}</strong></td>
                                        <td>
                                            <span className={i.quantity_in_stock <= i.min_stock_level ? 'status-pill-absent' : 'status-pill-present'}>
                                                {i.quantity_in_stock <= i.min_stock_level ? 'LOW STOCK' : 'IN STOCK'}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                )}

                {/* 4. PAYMENTS REPORT TABLE */}
                {activeTab === 'payments' && (
                    <table className="admin-custom-table">
                        <thead>
                            <tr>
                                <th>Receipt / Invoice #</th>
                                <th>Customer Name</th>
                                <th>Mobile</th>
                                <th>Payment Method</th>
                                <th>Invoice Total</th>
                                <th>Amount Paid</th>
                                <th>Balance Due</th>
                                <th>Payment Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {(!reportData.data || reportData.data.length === 0) ? (
                                <tr>
                                    <td colSpan={8} className="text-center py-6 text-gray-500">
                                        No payment receipts logged for <strong>{datePeriod.toUpperCase()}</strong> filter.
                                    </td>
                                </tr>
                            ) : (
                                reportData.data.map((p, idx) => (
                                    <tr key={p.id || idx}>
                                        <td><strong className="font-mono text-blue-900 text-xs">{p.invoice_number || `REC-${p.id}`}</strong></td>
                                        <td><strong>{p.customer_name}</strong></td>
                                        <td>{p.customer_phone || '-'}</td>
                                        <td><span className="uppercase text-xs font-bold text-gray-700">{p.payment_method || 'UPI'}</span></td>
                                        <td>{formatCurr(p.total_amount)}</td>
                                        <td><strong className="text-emerald-700">{formatCurr(p.amount_paid)}</strong></td>
                                        <td><span className="text-rose-600 font-bold">{formatCurr(p.amount_due)}</span></td>
                                        <td>
                                            <span className={`status-pill-${(p.payment_status || '').toLowerCase() === 'paid' ? 'present' : (p.payment_status || '').toLowerCase() === 'partially_paid' ? 'half_day' : 'absent'}`}>
                                                {(p.payment_status || 'pending').replace('_', ' ').toUpperCase()}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                )}

                {/* 5. BUSINESS EXECUTIVE SUMMARY */}
                {activeTab === 'business' && (
                    <div className="business-summary-grid">
                        <div className="exec-summary-card">
                            <h3><TrendingUp size={18} className="text-emerald-600" /> Revenue & Financial Growth ({datePeriod.toUpperCase()})</h3>
                            <div className="exec-metrics-list">
                                <div className="exec-row"><span>Total Gross Invoiced:</span> <strong>{formatCurr(reportData.summary?.gross_invoiced)}</strong></div>
                                <div className="exec-row"><span>Total Cash / UPI Collections:</span> <strong className="text-emerald-700">{formatCurr(reportData.summary?.total_revenue)}</strong></div>
                                <div className="exec-row"><span>Outstanding Uncollected Due:</span> <strong className="text-rose-600">{formatCurr(reportData.summary?.outstanding_due)}</strong></div>
                                <div className="exec-row"><span>Monthly Staff Payroll Expense:</span> <span className="text-purple-700 font-bold">{formatCurr(reportData.summary?.monthly_payroll)}</span></div>
                            </div>
                        </div>

                        <div className="exec-summary-card">
                            <h3><Kanban size={18} className="text-blue-600" /> Dispatch & Lead Acquisition</h3>
                            <div className="exec-metrics-list">
                                <div className="exec-row"><span>Total Inbound Leads:</span> <strong>{reportData.summary?.total_leads || 0} Leads</strong></div>
                                <div className="exec-row"><span>Completed Service Dispatches:</span> <strong className="text-emerald-700">{reportData.summary?.completed_jobs || 0} Jobs</strong></div>
                                <div className="exec-row"><span>Lead Conversion Efficiency:</span> <span className="text-blue-700 font-bold">{reportData.summary?.total_leads > 0 ? Math.round((reportData.summary.completed_jobs / reportData.summary.total_leads) * 100) : 0}%</span></div>
                            </div>
                        </div>

                        <div className="exec-summary-card">
                            <h3><Package size={18} className="text-amber-600" /> Operational & Inventory Assets</h3>
                            <div className="exec-metrics-list">
                                <div className="exec-row"><span>Spare Parts Asset Valuation:</span> <strong className="text-purple-700">{formatCurr(reportData.summary?.inventory_valuation)}</strong></div>
                                <div className="exec-row"><span>Low Stock Warning Items:</span> <strong className="text-rose-600">{reportData.summary?.low_stock_items || 0} Items</strong></div>
                                <div className="exec-row"><span>Active Staff Roster Count:</span> <span className="font-bold text-gray-900">{reportData.summary?.total_staff || 0} Employees</span></div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
