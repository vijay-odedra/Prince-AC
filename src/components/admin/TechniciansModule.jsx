import React, { useState, useEffect, useCallback } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
    Wrench,
    Plus,
    Calendar,
    Clock,
    UserCheck,
    AlertCircle,
    CheckCircle2,
    X,
    Search,
    Phone,
    Mail,
    Shield,
    MapPin,
    RefreshCw
} from 'lucide-react';
import './TechniciansModule.css';

export default function TechniciansModule() {
    const { adminUser } = useAuth();
    const isAdmin = adminUser?.role === 'admin';

    const [technicians, setTechnicians] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');

    // Modals
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
    const [selectedTech, setSelectedTech] = useState(null);

    // Form: Create Technician
    const [createForm, setCreateForm] = useState({
        full_name: '',
        email_address: '',
        phone_number: '',
        password: '',
        specialization: ''
    });
    const [createError, setCreateError] = useState('');
    const [submittingCreate, setSubmittingCreate] = useState(false);

    // Form: Assign Visit
    const [assignForm, setAssignForm] = useState({
        booking_id: '',
        lead_id: '',
        visit_date: new Date().toISOString().split('T')[0],
        visit_time_slot: '09:00 AM - 12:00 PM',
        address: '',
        notes: ''
    });
    const [assignError, setAssignError] = useState('');
    const [submittingAssign, setSubmittingAssign] = useState(false);

    // Fetch technicians roster
    const fetchTechnicians = useCallback(async () => {
        setLoading(true);
        try {
            const res = await api.get('/technicians/list');
            if (res.success && Array.isArray(res.data)) {
                setTechnicians(res.data);
            } else {
                // Fallback mock roster for dev demo
                setTechnicians([
                    { technician_id: 1, admin_id: 10, full_name: 'Rakesh Kumar', email_address: 'rakesh@princeac.com', phone_number: '+919876511111', specialization: 'VRF & Commercial Systems', is_available: 1, current_status: 'available' },
                    { technician_id: 2, admin_id: 11, full_name: 'Suresh Patel', email_address: 'suresh@princeac.com', phone_number: '+919876522222', specialization: 'Split & Inverter AC', is_available: 0, current_status: 'on_visit' },
                    { technician_id: 3, admin_id: 12, full_name: 'Amit Sharma', email_address: 'amit@princeac.com', phone_number: '+919876533333', specialization: 'Ductable & Cassette Units', is_available: 1, current_status: 'available' },
                    { technician_id: 4, admin_id: 13, full_name: 'Mahesh Parmar', email_address: 'mahesh@princeac.com', phone_number: '+919876544444', specialization: 'Gas Leakage & Refill Specialist', is_available: 0, current_status: 'off_duty' }
                ]);
            }
        } catch (err) {
            console.error('Fetch technicians error:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchTechnicians();
    }, [fetchTechnicians]);

    // Handle Quick Status Flip
    const handleStatusToggle = async (techId, newStatus) => {
        try {
            const res = await api.post('/technicians/set-availability', {
                technician_id: techId,
                current_status: newStatus
            });
            if (res.success) {
                fetchTechnicians();
            } else {
                // Optimistic UI update
                setTechnicians(prev => prev.map(t =>
                    t.technician_id === techId
                        ? {
                            ...t,
                            current_status: newStatus,
                            is_available: newStatus === 'available' ? 1 : 0
                        }
                        : t
                ));
            }
        } catch (err) {
            console.error('Status toggle error:', err);
        }
    };

    // Handle Create Technician Submit
    const handleCreateSubmit = async (e) => {
        e.preventDefault();
        setCreateError('');

        if (!createForm.full_name || !createForm.email_address || !createForm.password) {
            setCreateError('Full Name, Email Address, and Password are required.');
            return;
        }

        setSubmittingCreate(true);
        try {
            const res = await api.post('/technicians/create', createForm);
            if (res.success) {
                setIsCreateModalOpen(false);
                setCreateForm({ full_name: '', email_address: '', phone_number: '', password: '', specialization: '' });
                fetchTechnicians();
            } else {
                setCreateError(res.message || 'Failed to create technician account.');
            }
        } catch (err) {
            setCreateError('Server error creating technician.');
        } finally {
            setSubmittingCreate(false);
        }
    };

    // Handle Assign Visit Submit
    const handleAssignSubmit = async (e) => {
        e.preventDefault();
        setAssignError('');

        if (!assignForm.booking_id && !assignForm.lead_id) {
            setAssignError('Please specify either a Booking ID or Lead ID for assignment.');
            return;
        }

        setSubmittingAssign(true);
        try {
            const payload = {
                technician_id: selectedTech.technician_id,
                visit_date: assignForm.visit_date,
                visit_time_slot: assignForm.visit_time_slot,
                address: assignForm.address,
                notes: assignForm.notes
            };
            if (assignForm.booking_id) payload.booking_id = parseInt(assignForm.booking_id, 10);
            if (assignForm.lead_id) payload.lead_id = parseInt(assignForm.lead_id, 10);

            const res = await api.post('/technicians/assign', payload);
            if (res.success) {
                setIsAssignModalOpen(false);
                setSelectedTech(null);
                setAssignForm({ booking_id: '', lead_id: '', visit_date: new Date().toISOString().split('T')[0], visit_time_slot: '09:00 AM - 12:00 PM', address: '', notes: '' });
                fetchTechnicians();
            } else {
                setAssignError(res.message || 'Failed to assign technician.');
            }
        } catch (err) {
            setAssignError('Conflict error: Technician may already have an active visit at this date and time slot.');
        } finally {
            setSubmittingAssign(false);
        }
    };

    const getStatusPill = (status) => {
        switch (status) {
            case 'available':
                return <span className="status-pill-green"><span className="status-dot-green"></span> AVAILABLE</span>;
            case 'on_visit':
                return <span className="status-pill-amber"><span className="status-dot-amber"></span> ON VISIT</span>;
            case 'off_duty':
            default:
                return <span className="status-pill-gray"><span className="status-dot-gray"></span> OFF DUTY</span>;
        }
    };

    const filteredTechs = technicians.filter(t => {
        const matchesSearch = t.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            t.specialization?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            t.phone_number?.includes(searchQuery);
        const matchesStatus = filterStatus === 'all' || t.current_status === filterStatus;
        return matchesSearch && matchesStatus;
    });

    return (
        <div className="technicians-module-container">
            {/* HEADER */}
            <div className="module-header-bar">
                <div>
                    <div className="module-badge">
                        <Wrench size={14} /> FIELD STAFF MANAGEMENT
                    </div>
                    <h1 className="module-title">Technicians Roster & Dispatch</h1>
                    <p className="module-subtitle">
                        View technician live availability, create profiles, and assign service visits.
                    </p>
                </div>

                <div className="module-header-actions">
                    {isAdmin && (
                        <button
                            onClick={() => setIsCreateModalOpen(true)}
                            className="btn-primary-action"
                        >
                            <Plus size={16} />
                            <span>+ Create Technician</span>
                        </button>
                    )}
                    <button
                        onClick={fetchTechnicians}
                        className="btn-icon-secondary"
                        title="Refresh Roster"
                    >
                        <RefreshCw size={16} className={loading ? 'spin-icon' : ''} />
                    </button>
                </div>
            </div>

            {/* FILTER & SEARCH */}
            <div className="module-filter-bar">
                <div className="search-input-wrapper">
                    <Search size={18} className="search-icon" />
                    <input
                        type="text"
                        placeholder="Search technician by name, specialization, or phone..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="search-input"
                    />
                </div>

                <div className="status-filter-pills">
                    <button
                        className={`filter-pill ${filterStatus === 'all' ? 'active' : ''}`}
                        onClick={() => setFilterStatus('all')}
                    >
                        All ({technicians.length})
                    </button>
                    <button
                        className={`filter-pill ${filterStatus === 'available' ? 'active' : ''}`}
                        onClick={() => setFilterStatus('available')}
                    >
                        Available ({technicians.filter(t => t.current_status === 'available').length})
                    </button>
                    <button
                        className={`filter-pill ${filterStatus === 'on_visit' ? 'active' : ''}`}
                        onClick={() => setFilterStatus('on_visit')}
                    >
                        On Visit ({technicians.filter(t => t.current_status === 'on_visit').length})
                    </button>
                    <button
                        className={`filter-pill ${filterStatus === 'off_duty' ? 'active' : ''}`}
                        onClick={() => setFilterStatus('off_duty')}
                    >
                        Off Duty ({technicians.filter(t => t.current_status === 'off_duty').length})
                    </button>
                </div>
            </div>

            {/* TECHNICIANS CARDS GRID */}
            <div className="tech-cards-grid">
                {filteredTechs.map((tech) => (
                    <div key={tech.technician_id} className="tech-card">
                        <div className="tech-card-header">
                            <div className="tech-avatar-circle">
                                {tech.full_name?.charAt(0).toUpperCase()}
                            </div>
                            <div className="tech-header-info">
                                <h3 className="tech-name">{tech.full_name}</h3>
                                <span className="tech-spec-label">{tech.specialization || 'General AC Technician'}</span>
                            </div>
                            <div>{getStatusPill(tech.current_status)}</div>
                        </div>

                        <div className="tech-details-list">
                            <div className="detail-item">
                                <Phone size={14} className="detail-icon" />
                                <a href={`tel:${tech.phone_number}`} className="detail-link">{tech.phone_number || 'N/A'}</a>
                            </div>
                            <div className="detail-item">
                                <Mail size={14} className="detail-icon" />
                                <span>{tech.email_address}</span>
                            </div>
                        </div>

                        <div className="tech-card-footer">
                            <div className="status-change-group">
                                <span className="quick-label">SET STATUS:</span>
                                <button
                                    className={`btn-status-toggle ${tech.current_status === 'available' ? 'active-green' : ''}`}
                                    onClick={() => handleStatusToggle(tech.technician_id, 'available')}
                                >
                                    Avail
                                </button>
                                <button
                                    className={`btn-status-toggle ${tech.current_status === 'on_visit' ? 'active-amber' : ''}`}
                                    onClick={() => handleStatusToggle(tech.technician_id, 'on_visit')}
                                >
                                    Visit
                                </button>
                                <button
                                    className={`btn-status-toggle ${tech.current_status === 'off_duty' ? 'active-gray' : ''}`}
                                    onClick={() => handleStatusToggle(tech.technician_id, 'off_duty')}
                                >
                                    Off
                                </button>
                            </div>

                            <button
                                className="btn-assign-visit"
                                onClick={() => {
                                    setSelectedTech(tech);
                                    setIsAssignModalOpen(true);
                                }}
                            >
                                <Calendar size={14} /> Assign Visit
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* MODAL: CREATE TECHNICIAN (ADMIN ONLY) */}
            {isCreateModalOpen && (
                <div className="drawer-overlay" onClick={() => setIsCreateModalOpen(false)}>
                    <div className="lead-modal-box" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <div>
                                <span className="modal-badge">+ ADMIN REGISTRATION</span>
                                <h2>Create Technician Account</h2>
                            </div>
                            <button className="btn-close-modal" onClick={() => setIsCreateModalOpen(false)}>
                                <X size={20} />
                            </button>
                        </div>

                        {createError && (
                            <div className="modal-error-banner">
                                <AlertCircle size={16} /> {createError}
                            </div>
                        )}

                        <form onSubmit={handleCreateSubmit} className="modal-form">
                            <div className="form-group">
                                <label>FULL NAME *</label>
                                <input
                                    type="text"
                                    placeholder="e.g. Rakesh Kumar"
                                    value={createForm.full_name}
                                    onChange={(e) => setCreateForm({ ...createForm, full_name: e.target.value })}
                                    required
                                    className="modal-input"
                                />
                            </div>

                            <div className="form-row-2">
                                <div className="form-group">
                                    <label>EMAIL ADDRESS *</label>
                                    <input
                                        type="email"
                                        placeholder="rakesh@princeac.com"
                                        value={createForm.email_address}
                                        onChange={(e) => setCreateForm({ ...createForm, email_address: e.target.value })}
                                        required
                                        className="modal-input"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>PHONE NUMBER</label>
                                    <input
                                        type="tel"
                                        placeholder="+91 98765 11111"
                                        value={createForm.phone_number}
                                        onChange={(e) => setCreateForm({ ...createForm, phone_number: e.target.value })}
                                        className="modal-input"
                                    />
                                </div>
                            </div>

                            <div className="form-row-2">
                                <div className="form-group">
                                    <label>INITIAL PASSWORD *</label>
                                    <input
                                        type="password"
                                        placeholder="••••••••"
                                        value={createForm.password}
                                        onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                                        required
                                        className="modal-input"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>SPECIALIZATION</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. VRF / Chillers / Split AC"
                                        value={createForm.specialization}
                                        onChange={(e) => setCreateForm({ ...createForm, specialization: e.target.value })}
                                        className="modal-input"
                                    />
                                </div>
                            </div>

                            <div className="modal-actions-row">
                                <button type="button" onClick={() => setIsCreateModalOpen(false)} className="btn-modal-cancel">
                                    Cancel
                                </button>
                                <button type="submit" disabled={submittingCreate} className="btn-modal-submit">
                                    {submittingCreate ? 'Creating...' : 'Create Technician Account'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL: ASSIGN TECHNICIAN TO VISIT */}
            {isAssignModalOpen && selectedTech && (
                <div className="drawer-overlay" onClick={() => setIsAssignModalOpen(false)}>
                    <div className="lead-modal-box" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <div>
                                <span className="modal-badge">DISPATCH ASSIGNMENT</span>
                                <h2>Assign {selectedTech.full_name}</h2>
                            </div>
                            <button className="btn-close-modal" onClick={() => setIsAssignModalOpen(false)}>
                                <X size={20} />
                            </button>
                        </div>

                        {assignError && (
                            <div className="modal-error-banner">
                                <AlertCircle size={16} /> {assignError}
                            </div>
                        )}

                        <form onSubmit={handleAssignSubmit} className="modal-form">
                            <div className="form-row-2">
                                <div className="form-group">
                                    <label>BOOKING ID (ATTACH TO BOOKING)</label>
                                    <input
                                        type="number"
                                        placeholder="e.g. 2"
                                        value={assignForm.booking_id}
                                        onChange={(e) => setAssignForm({ ...assignForm, booking_id: e.target.value, lead_id: '' })}
                                        className="modal-input"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>OR LEAD ID (ATTACH TO LEAD)</label>
                                    <input
                                        type="number"
                                        placeholder="e.g. 5"
                                        value={assignForm.lead_id}
                                        onChange={(e) => setAssignForm({ ...assignForm, lead_id: e.target.value, booking_id: '' })}
                                        className="modal-input"
                                    />
                                </div>
                            </div>

                            <div className="form-row-2">
                                <div className="form-group">
                                    <label>VISIT DATE *</label>
                                    <input
                                        type="date"
                                        value={assignForm.visit_date}
                                        onChange={(e) => setAssignForm({ ...assignForm, visit_date: e.target.value })}
                                        required
                                        className="modal-input"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>TIME SLOT *</label>
                                    <select
                                        value={assignForm.visit_time_slot}
                                        onChange={(e) => setAssignForm({ ...assignForm, visit_time_slot: e.target.value })}
                                        className="modal-select"
                                    >
                                        <option value="09:00 AM - 12:00 PM">09:00 AM - 12:00 PM</option>
                                        <option value="12:00 PM - 04:00 PM">12:00 PM - 04:00 PM</option>
                                        <option value="04:00 PM - 08:00 PM">04:00 PM - 08:00 PM</option>
                                    </select>
                                </div>
                            </div>

                            <div className="form-group">
                                <label>SERVICE ADDRESS (AUTO-FILLED IF BOOKING ID GIVEN)</label>
                                <input
                                    type="text"
                                    placeholder="Enter visit address if assigning lead manually"
                                    value={assignForm.address}
                                    onChange={(e) => setAssignForm({ ...assignForm, address: e.target.value })}
                                    className="modal-input"
                                />
                            </div>

                            <div className="form-group">
                                <label>DISPATCH INSTRUCTIONS & NOTES</label>
                                <textarea
                                    rows={2}
                                    placeholder="Instructions for technician visit..."
                                    value={assignForm.notes}
                                    onChange={(e) => setAssignForm({ ...assignForm, notes: e.target.value })}
                                    className="modal-textarea"
                                />
                            </div>

                            <div className="modal-actions-row">
                                <button type="button" onClick={() => setIsAssignModalOpen(false)} className="btn-modal-cancel">
                                    Cancel
                                </button>
                                <button type="submit" disabled={submittingAssign} className="btn-modal-submit">
                                    {submittingAssign ? 'Assigning...' : 'Confirm Dispatch Assignment'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
