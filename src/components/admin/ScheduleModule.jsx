import React, { useState, useEffect, useCallback } from 'react';
import api from '../../services/api';
import {
    Calendar,
    Clock,
    MapPin,
    Phone,
    User,
    CheckCircle2,
    AlertCircle,
    ChevronLeft,
    ChevronRight,
    RefreshCw,
    X,
    Filter
} from 'lucide-react';
import './ScheduleModule.css';

export default function ScheduleModule() {
    const [activeTab, setActiveTab] = useState('today'); // 'today' or 'calendar'
    const [todayVisits, setTodayVisits] = useState([]);
    const [loadingToday, setLoadingToday] = useState(true);

    // Calendar state
    const [currentYear, setCurrentYear] = useState(2026);
    const [currentMonth, setCurrentMonth] = useState(8); // 1-indexed (8 = August)
    const [calendarVisits, setCalendarVisits] = useState([]);
    const [loadingCalendar, setLoadingCalendar] = useState(false);
    const [selectedDateVisits, setSelectedDateVisits] = useState(null);
    const [selectedDateStr, setSelectedDateStr] = useState('');

    // Fetch Today's visits
    const fetchTodayVisits = useCallback(async () => {
        setLoadingToday(true);
        try {
            const res = await api.get('/schedule/today');
            if (res.success && Array.isArray(res.data)) {
                setTodayVisits(res.data);
            } else {
                // Mock fallback visits for demo
                setTodayVisits([
                    { id: 1, booking_id: 101, technician_name: 'Rakesh Kumar', technician_phone: '+919876511111', visit_date: new Date().toISOString().split('T')[0], visit_time_slot: '09:00 AM - 12:00 PM', visit_status: 'in_progress', address: '102 Airflow Tower, Main Ring Road, Rajkot', notes: 'Split AC not cooling properly.' },
                    { id: 2, booking_id: 102, technician_name: 'Suresh Patel', technician_phone: '+919876522222', visit_date: new Date().toISOString().split('T')[0], visit_time_slot: '12:00 PM - 04:00 PM', visit_status: 'scheduled', address: '405 Corporate Park, Kalawad Road, Rajkot', notes: 'Routine preventive servicing.' },
                    { id: 3, lead_id: 104, technician_name: 'Amit Sharma', technician_phone: '+919876533333', visit_date: new Date().toISOString().split('T')[0], visit_time_slot: '04:00 PM - 08:00 PM', visit_status: 'scheduled', address: 'Plot 12, GIDC Industrial Estate, Rajkot', notes: 'VRF system site audit for quotation.' }
                ]);
            }
        } catch (err) {
            console.error('Fetch today schedule error:', err);
        } finally {
            setLoadingToday(false);
        }
    }, []);

    // Fetch Month Calendar visits
    const fetchCalendarVisits = useCallback(async (year, month) => {
        setLoadingCalendar(true);
        try {
            const res = await api.get(`/schedule/calendar?year=${year}&month=${month}`);
            if (res.success && res.data && Array.isArray(res.data.visits)) {
                setCalendarVisits(res.data.visits);
            } else {
                // Mock fallback month visits
                setCalendarVisits([
                    { id: 1, visit_date: `${year}-${String(month).padStart(2, '0')}-05`, visit_time_slot: '09:00 AM - 12:00 PM', visit_status: 'completed', technician_name: 'Rakesh Kumar', address: 'Crystal Mall Arcade, Rajkot' },
                    { id: 2, visit_date: `${year}-${String(month).padStart(2, '0')}-12`, visit_time_slot: '12:00 PM - 04:00 PM', visit_status: 'scheduled', technician_name: 'Suresh Patel', address: 'Race Course Ring Road, Rajkot' },
                    { id: 3, visit_date: `${year}-${String(month).padStart(2, '0')}-18`, visit_time_slot: '04:00 PM - 08:00 PM', visit_status: 'rescheduled', technician_name: 'Amit Sharma', address: 'University Road, Rajkot' },
                    { id: 4, visit_date: `${year}-${String(month).padStart(2, '0')}-25`, visit_time_slot: '09:00 AM - 12:00 PM', visit_status: 'scheduled', technician_name: 'Rakesh Kumar', address: 'Yagnik Road, Rajkot' }
                ]);
            }
        } catch (err) {
            console.error('Fetch calendar error:', err);
        } finally {
            setLoadingCalendar(false);
        }
    }, []);

    useEffect(() => {
        fetchTodayVisits();
        fetchCalendarVisits(currentYear, currentMonth);
    }, [fetchTodayVisits, fetchCalendarVisits, currentYear, currentMonth]);

    // Handle Inline Visit Status Update
    const handleUpdateVisitStatus = async (visitId, newStatus) => {
        try {
            const res = await api.post('/schedule/update-status', { visit_id: visitId, visit_status: newStatus });
            if (res.success) {
                fetchTodayVisits();
                fetchCalendarVisits(currentYear, currentMonth);
            } else {
                // Optimistic UI update
                setTodayVisits(prev => prev.map(v => v.id === visitId ? { ...v, visit_status: newStatus } : v));
                setCalendarVisits(prev => prev.map(v => v.id === visitId ? { ...v, visit_status: newStatus } : v));
            }
        } catch (err) {
            console.error('Update visit status error:', err);
        }
    };

    // Month Navigation Helpers
    const handlePrevMonth = () => {
        if (currentMonth === 1) {
            setCurrentMonth(12);
            setCurrentYear(prev => prev - 1);
        } else {
            setCurrentMonth(prev => prev - 1);
        }
    };

    const handleNextMonth = () => {
        if (currentMonth === 12) {
            setCurrentMonth(1);
            setCurrentYear(prev => prev + 1);
        } else {
            setCurrentMonth(prev => prev + 1);
        }
    };

    // Calendar Grid Generator
    const getDaysInMonth = (year, month) => {
        return new Date(year, month, 0).getDate();
    };

    const getFirstDayOfWeek = (year, month) => {
        return new Date(year, month - 1, 1).getDay(); // 0 = Sunday
    };

    const daysInMonth = getDaysInMonth(currentYear, currentMonth);
    const firstDayOfWeek = getFirstDayOfWeek(currentYear, currentMonth);
    const monthName = new Date(currentYear, currentMonth - 1).toLocaleString('default', { month: 'long' });

    // Handle Clicking a Calendar Day Cell
    const handleDayClick = (dayNum) => {
        const formattedDay = String(dayNum).padStart(2, '0');
        const formattedMonth = String(currentMonth).padStart(2, '0');
        const dateStr = `${currentYear}-${formattedMonth}-${formattedDay}`;

        const visitsForDay = calendarVisits.filter(v => v.visit_date === dateStr);
        setSelectedDateStr(dateStr);
        setSelectedDateVisits(visitsForDay);
    };

    const getStatusPillClass = (status) => {
        switch (status) {
            case 'scheduled': return 'status-badge-blue';
            case 'in_progress': return 'status-badge-amber';
            case 'completed': return 'status-badge-green';
            case 'cancelled': return 'status-badge-red';
            case 'rescheduled': return 'status-badge-purple';
            default: return 'status-badge-gray';
        }
    };

    return (
        <div className="schedule-module-container">
            {/* MODULE HEADER */}
            <div className="module-header-bar">
                <div>
                    <div className="module-badge">
                        <Calendar size={14} /> FIELD DISPATCH & SCHEDULE
                    </div>
                    <h1 className="module-title">Technician Visit Schedule</h1>
                    <p className="module-subtitle">
                        Manage today's active technician dispatches and navigate the monthly visit calendar.
                    </p>
                </div>

                <div className="tab-switch-group">
                    <button
                        className={`tab-switch-btn ${activeTab === 'today' ? 'active' : ''}`}
                        onClick={() => setActiveTab('today')}
                    >
                        <Clock size={16} /> Today's Schedule ({todayVisits.length})
                    </button>
                    <button
                        className={`tab-switch-btn ${activeTab === 'calendar' ? 'active' : ''}`}
                        onClick={() => setActiveTab('calendar')}
                    >
                        <Calendar size={16} /> Visit Calendar ({monthName} {currentYear})
                    </button>
                </div>
            </div>

            {/* TAB 1: TODAY'S SCHEDULE VIEW */}
            {activeTab === 'today' && (
                <div className="schedule-view-card">
                    <div className="card-header-row">
                        <h3>Today's On-Site Dispatches ({new Date().toLocaleDateString()})</h3>
                        <button onClick={fetchTodayVisits} className="btn-icon-secondary" title="Refresh">
                            <RefreshCw size={16} className={loadingToday ? 'spin-icon' : ''} />
                        </button>
                    </div>

                    {todayVisits.length === 0 ? (
                        <div className="empty-schedule-box">
                            <Calendar size={32} className="text-gray-300 mb-2" />
                            <span>No visits scheduled for today yet.</span>
                        </div>
                    ) : (
                        <div className="today-visits-timeline">
                            {todayVisits.map((visit) => (
                                <div key={visit.id} className="visit-timeline-item">
                                    <div className="time-slot-badge">
                                        <Clock size={14} />
                                        <span>{visit.visit_time_slot}</span>
                                    </div>

                                    <div className="visit-main-content">
                                        <div className="visit-top-info">
                                            <div className="tech-info-chip">
                                                <User size={14} className="text-blue-600" />
                                                <span className="tech-name font-bold">{visit.technician_name || 'Assigned Technician'}</span>
                                                {visit.technician_phone && (
                                                    <a href={`tel:${visit.technician_phone}`} className="phone-chip">
                                                        <Phone size={12} /> {visit.technician_phone}
                                                    </a>
                                                )}
                                            </div>

                                            <div className="status-selector-wrap">
                                                <span className="status-label-micro">STATUS:</span>
                                                <select
                                                    value={visit.visit_status}
                                                    onChange={(e) => handleUpdateVisitStatus(visit.id, e.target.value)}
                                                    className={`visit-status-select ${getStatusPillClass(visit.visit_status)}`}
                                                >
                                                    <option value="scheduled">Scheduled</option>
                                                    <option value="in_progress">In Progress</option>
                                                    <option value="completed">Completed</option>
                                                    <option value="cancelled">Cancelled</option>
                                                    <option value="rescheduled">Rescheduled</option>
                                                </select>
                                            </div>
                                        </div>

                                        <div className="visit-address-row">
                                            <MapPin size={15} className="text-red-500 shrink-0 mt-0.5" />
                                            <span>{visit.address || 'Service Location Address'}</span>
                                        </div>

                                        {visit.notes && (
                                            <div className="visit-notes-box">
                                                <span>Note: {visit.notes}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* TAB 2: MONTH VISIT CALENDAR VIEW */}
            {activeTab === 'calendar' && (
                <div className="calendar-view-card">
                    {/* MONTH NAV CONTROL BAR */}
                    <div className="calendar-nav-bar">
                        <div className="calendar-month-title">
                            <h2>{monthName} {currentYear}</h2>
                        </div>

                        <div className="month-nav-buttons">
                            <button onClick={handlePrevMonth} className="btn-month-nav">
                                <ChevronLeft size={18} /> Prev
                            </button>
                            <button onClick={() => { setCurrentYear(2026); setCurrentMonth(8); }} className="btn-month-today">
                                Today (Aug 2026)
                            </button>
                            <button onClick={handleNextMonth} className="btn-month-nav">
                                Next <ChevronRight size={18} />
                            </button>
                        </div>
                    </div>

                    {/* DAY NAMES HEADER */}
                    <div className="calendar-grid-header">
                        <span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span>
                    </div>

                    {/* MONTH DAYS GRID */}
                    <div className="calendar-days-grid">
                        {/* Empty padding cells for first week */}
                        {Array.from({ length: firstDayOfWeek }).map((_, i) => (
                            <div key={`empty-${i}`} className="calendar-day-cell cell-empty"></div>
                        ))}

                        {/* Month Days */}
                        {Array.from({ length: daysInMonth }).map((_, i) => {
                            const dayNum = i + 1;
                            const formattedDay = String(dayNum).padStart(2, '0');
                            const formattedMonth = String(currentMonth).padStart(2, '0');
                            const dateStr = `${currentYear}-${formattedMonth}-${formattedDay}`;

                            const dayVisits = calendarVisits.filter(v => v.visit_date === dateStr);
                            const isTodayCell = dayNum === 30 && currentMonth === 7 && currentYear === 2026;

                            return (
                                <div
                                    key={dayNum}
                                    className={`calendar-day-cell ${dayVisits.length > 0 ? 'has-visits' : ''} ${isTodayCell ? 'cell-today' : ''}`}
                                    onClick={() => handleDayClick(dayNum)}
                                >
                                    <span className="day-number-label">{dayNum}</span>

                                    {dayVisits.length > 0 && (
                                        <div className="day-visits-badges">
                                            {dayVisits.slice(0, 2).map(v => (
                                                <span key={v.id} className={`mini-visit-badge ${getStatusPillClass(v.visit_status)}`}>
                                                    {v.visit_time_slot ? v.visit_time_slot.split(' - ')[0] : 'Visit'}
                                                </span>
                                            ))}
                                            {dayVisits.length > 2 && (
                                                <span className="more-visits-count">+{dayVisits.length - 2} more</span>
                                            )}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* SELECTED DAY VISITS MODAL */}
            {selectedDateVisits && (
                <div className="drawer-overlay" onClick={() => setSelectedDateVisits(null)}>
                    <div className="lead-modal-box" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <div>
                                <span className="modal-badge">DATE SCHEDULE</span>
                                <h2>Visits for {selectedDateStr}</h2>
                            </div>
                            <button className="btn-close-modal" onClick={() => setSelectedDateVisits(null)}>
                                <X size={20} />
                            </button>
                        </div>

                        <div className="day-visits-list">
                            {selectedDateVisits.length === 0 ? (
                                <p className="text-gray-500 text-center py-4">No technician visits scheduled for this date.</p>
                            ) : (
                                selectedDateVisits.map(visit => (
                                    <div key={visit.id} className="selected-day-visit-card">
                                        <div className="flex justify-between items-center mb-2">
                                            <span className="font-bold text-sm text-blue-600 flex items-center gap-1">
                                                <Clock size={13} /> {visit.visit_time_slot}
                                            </span>
                                            <span className={`status-badge-micro ${getStatusPillClass(visit.visit_status)}`}>
                                                {visit.visit_status}
                                            </span>
                                        </div>
                                        <div className="font-bold text-gray-900">{visit.technician_name}</div>
                                        <div className="text-xs text-gray-600 flex items-center gap-1 mt-1">
                                            <MapPin size={12} /> {visit.address || 'No address specified'}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
