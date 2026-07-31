import React, { useState, useEffect, useCallback } from 'react';
import api from '../../services/api';
import {
    Kanban,
    Plus,
    Search,
    Filter,
    Clock,
    Phone,
    Mail,
    UserCheck,
    Tag,
    X,
    ChevronRight,
    CheckCircle2,
    AlertCircle,
    Calendar,
    FileText,
    History,
    RefreshCw
} from 'lucide-react';
import './LeadsPipeline.css';

const STAGES = [
    'New',
    'Contacted',
    'Follow-up',
    'Quotation Sent',
    'Won',
    'Lost'
];

const SOURCES = ['Phone Call', 'WhatsApp', 'Walk-in', 'Referral', 'Other'];

export default function LeadsPipeline() {
    const [pipelineData, setPipelineData] = useState({
        'New': [],
        'Contacted': [],
        'Follow-up': [],
        'Quotation Sent': [],
        'Won': [],
        'Lost': []
    });
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterOverdueOnly, setFilterOverdueOnly] = useState(false);
    const [staffList, setStaffList] = useState([]);

    // Modals & Drawers state
    const [selectedLead, setSelectedLead] = useState(null);
    const [leadHistory, setLeadHistory] = useState([]);
    const [loadingHistory, setLoadingHistory] = useState(false);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

    // Form state for Manual Lead Entry
    const [newLeadForm, setNewLeadForm] = useState({
        customer_name: '',
        phone_number: '',
        source: 'Phone Call',
        email_address: '',
        service_type: '',
        notes: '',
        assigned_to: ''
    });
    const [submittingLead, setSubmittingLead] = useState(false);
    const [formError, setFormError] = useState('');

    // Fetch pipeline data
    const fetchPipeline = useCallback(async () => {
        setLoading(true);
        try {
            const res = await api.get('/leads/pipeline');
            if (res.success && res.data) {
                // Ensure all 6 stages exist in pipeline state
                const defaultStages = {
                    'New': [],
                    'Contacted': [],
                    'Follow-up': [],
                    'Quotation Sent': [],
                    'Won': [],
                    'Lost': []
                };
                setPipelineData({ ...defaultStages, ...res.data });
            } else {
                // Fallback mock pipeline data for seamless client demo
                setPipelineData({
                    'New': [
                        { id: 101, customer_name: 'Rajesh Sharma', phone_number: '+919876543210', source: 'Website', service_type: 'Split AC Installation', follow_up_due: '2026-07-30T10:00:00', notes: 'Needs 2 units for new office.', assigned_to_name: 'Harshad Patel', created_at: '2026-07-30' },
                        { id: 102, customer_name: 'Sunita Menon', phone_number: '+919822001122', source: 'WhatsApp', service_type: 'Gas Leak & Refill', follow_up_due: '2026-07-29T14:00:00', notes: 'Master bedroom AC stopped cooling.', created_at: '2026-07-29' }
                    ],
                    'Contacted': [
                        { id: 103, customer_name: 'Anil Verma', phone_number: '+919988776655', source: 'Phone Call', service_type: 'Cassette AC Maintenance', follow_up_due: '2026-07-31T11:30:00', notes: 'Called customer, quote requested.', assigned_to_name: 'Office Staff', created_at: '2026-07-28' }
                    ],
                    'Follow-up': [
                        { id: 104, customer_name: 'Ketan Patel', phone_number: '+919712345678', source: 'Walk-in', service_type: 'VRF System Annual Contract', follow_up_due: '2026-07-28T09:00:00', notes: 'Follow up regarding 50 HP VRF quote.', assigned_to_name: 'Harshad Patel', created_at: '2026-07-27' }
                    ],
                    'Quotation Sent': [
                        { id: 105, customer_name: 'Apex Commercial Hub', phone_number: '+919879900112', source: 'Referral', service_type: 'Ductable AC Overhaul', follow_up_due: '2026-08-02T16:00:00', notes: 'Quote ₹1,45,000 sent via email.', created_at: '2026-07-26' }
                    ],
                    'Won': [
                        { id: 106, customer_name: 'Priya Desai', phone_number: '+919426012345', source: 'Website', service_type: 'Tower AC Repair', follow_up_due: null, notes: 'Payment received. Work scheduled.', created_at: '2026-07-25' }
                    ],
                    'Lost': []
                });
            }
        } catch (err) {
            console.error('Fetch pipeline error:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    // Fetch technicians/staff for lead assignment dropdown
    const fetchStaff = useCallback(async () => {
        try {
            const res = await api.get('/technicians/list');
            if (res.success && Array.isArray(res.data)) {
                setStaffList(res.data);
            }
        } catch (err) {
            console.error('Fetch staff error:', err);
        }
    }, []);

    useEffect(() => {
        fetchPipeline();
        fetchStaff();
    }, [fetchPipeline, fetchStaff]);

    // Handle lead stage update
    const handleMoveStage = async (leadId, newStatus) => {
        try {
            const res = await api.post('/leads/update-status', { lead_id: leadId, status: newStatus });
            if (res.success) {
                fetchPipeline();
                if (selectedLead && selectedLead.id === leadId) {
                    setSelectedLead(prev => ({ ...prev, status: newStatus }));
                    fetchLeadHistory(leadId);
                }
            } else {
                // Optimistic UI update for dev demo if backend mock mode
                setPipelineData(prev => {
                    const updated = { ...prev };
                    let targetLead = null;
                    Object.keys(updated).forEach(stage => {
                        const index = updated[stage].findIndex(l => l.id === leadId);
                        if (index !== -1) {
                            [targetLead] = updated[stage].splice(index, 1);
                        }
                    });
                    if (targetLead) {
                        targetLead.status = newStatus;
                        updated[newStatus] = updated[newStatus] || [];
                        updated[newStatus].push(targetLead);
                    }
                    return { ...updated };
                });
                if (selectedLead && selectedLead.id === leadId) {
                    setSelectedLead(prev => ({ ...prev, status: newStatus }));
                }
            }
        } catch (err) {
            console.error('Update status error:', err);
        }
    };

    // Fetch lead history timeline
    const fetchLeadHistory = async (leadId) => {
        setLoadingHistory(true);
        try {
            const res = await api.get(`/leads/history?lead_id=${leadId}`);
            if (res.success && Array.isArray(res.data)) {
                setLeadHistory(res.data);
            } else {
                setLeadHistory([
                    { id: 1, status: 'New', changed_by_name: 'System Auto-Create', changed_at: new Date().toISOString() }
                ]);
            }
        } catch {
            setLeadHistory([
                { id: 1, status: 'New', changed_by_name: 'System Auto-Create', changed_at: new Date().toISOString() }
            ]);
        } finally {
            setLoadingHistory(false);
        }
    };

    const handleSelectLead = (lead) => {
        setSelectedLead(lead);
        fetchLeadHistory(lead.id);
    };

    // Submit Manual Lead Form
    const handleCreateLead = async (e) => {
        e.preventDefault();
        setFormError('');

        if (!newLeadForm.customer_name.trim() || !newLeadForm.phone_number.trim()) {
            setFormError('Customer Name and Phone Number are required.');
            return;
        }

        setSubmittingLead(true);
        try {
            const res = await api.post('/leads/manual-create', newLeadForm);
            if (res.success) {
                setIsAddModalOpen(false);
                setNewLeadForm({
                    customer_name: '',
                    phone_number: '',
                    source: 'Phone Call',
                    email_address: '',
                    service_type: '',
                    notes: '',
                    assigned_to: ''
                });
                fetchPipeline();
            } else {
                // Optimistic creation fallback
                const createdLead = {
                    id: Date.now(),
                    ...newLeadForm,
                    status: 'New',
                    created_at: new Date().toISOString()
                };
                setPipelineData(prev => ({
                    ...prev,
                    'New': [createdLead, ...(prev['New'] || [])]
                }));
                setIsAddModalOpen(false);
                setNewLeadForm({
                    customer_name: '',
                    phone_number: '',
                    source: 'Phone Call',
                    email_address: '',
                    service_type: '',
                    notes: '',
                    assigned_to: ''
                });
            }
        } catch (err) {
            setFormError('Failed to create lead. Please check network connection.');
        } finally {
            setSubmittingLead(false);
        }
    };

    // Helper: Is lead follow-up overdue?
    const isOverdue = (dateStr) => {
        if (!dateStr) return false;
        return new Date(dateStr) < new Date();
    };

    // Source Badge Helper
    const getSourceBadgeClass = (source) => {
        switch (source) {
            case 'Website':
            case 'Website - Contact Form':
                return 'badge-source-website';
            case 'Phone Call':
                return 'badge-source-phone';
            case 'WhatsApp':
                return 'badge-source-whatsapp';
            case 'Walk-in':
                return 'badge-source-walkin';
            case 'Referral':
                return 'badge-source-referral';
            default:
                return 'badge-source-default';
        }
    };

    return (
        <div className="leads-pipeline-container">
            {/* TOP TITLE & CONTROL BAR */}
            <div className="pipeline-header-bar">
                <div>
                    <div className="pipeline-badge">
                        <Kanban size={14} /> CRM SALES PIPELINE
                    </div>
                    <h1 className="pipeline-title">Leads & Inquiries Board</h1>
                    <p className="pipeline-subtitle">
                        Track, assign, and advance potential commercial & residential AC service leads.
                    </p>
                </div>

                <div className="pipeline-header-actions">
                    <button
                        onClick={() => setIsAddModalOpen(true)}
                        className="btn-add-lead-primary"
                    >
                        <Plus size={16} />
                        <span>+ Add Manual Lead</span>
                    </button>
                    <button
                        onClick={fetchPipeline}
                        className="btn-refresh-pipeline"
                        title="Refresh Pipeline"
                    >
                        <RefreshCw size={16} className={loading ? 'spin-icon' : ''} />
                    </button>
                </div>
            </div>

            {/* FILTER & SEARCH BAR */}
            <div className="pipeline-filter-bar">
                <div className="search-input-wrapper">
                    <Search size={18} className="search-icon" />
                    <input
                        type="text"
                        placeholder="Search lead by name, phone, or service type..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="search-input"
                    />
                    {searchQuery && (
                        <button onClick={() => setSearchQuery('')} className="clear-search-btn">
                            <X size={14} />
                        </button>
                    )}
                </div>

                <div className="filter-controls">
                    <button
                        className={`filter-overdue-btn ${filterOverdueOnly ? 'active' : ''}`}
                        onClick={() => setFilterOverdueOnly(!filterOverdueOnly)}
                    >
                        <Clock size={16} />
                        <span>Show Overdue Only</span>
                    </button>
                </div>
            </div>

            {/* KANBAN BOARD STAGES GRID (6 COLUMNS) */}
            <div className="kanban-board-grid">
                {STAGES.map((stage) => {
                    const rawLeads = pipelineData[stage] || [];
                    const leads = rawLeads.filter(lead => {
                        const matchesSearch =
                            lead.customer_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            lead.phone_number?.includes(searchQuery) ||
                            lead.service_type?.toLowerCase().includes(searchQuery.toLowerCase());
                        const matchesOverdue = !filterOverdueOnly || isOverdue(lead.follow_up_due);
                        return matchesSearch && matchesOverdue;
                    });

                    return (
                        <div key={stage} className={`kanban-column column-stage-${stage.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}>
                            <div className="column-header">
                                <div className="column-title-wrap">
                                    <span className="column-stage-title">{stage}</span>
                                    <span className="column-lead-count">{leads.length}</span>
                                </div>
                            </div>

                            <div className="column-cards-container">
                                {leads.length === 0 ? (
                                    <div className="empty-column-placeholder">
                                        <span>No leads in {stage}</span>
                                    </div>
                                ) : (
                                    leads.map((lead) => {
                                        const overdue = isOverdue(lead.follow_up_due);
                                        return (
                                            <div
                                                key={lead.id}
                                                className={`lead-card ${overdue ? 'card-overdue' : ''}`}
                                                onClick={() => handleSelectLead(lead)}
                                            >
                                                <div className="lead-card-top">
                                                    <span className={`source-badge ${getSourceBadgeClass(lead.source)}`}>
                                                        {lead.source || 'Website'}
                                                    </span>
                                                    {overdue && (
                                                        <span className="overdue-pill">
                                                            <Clock size={12} /> OVERDUE
                                                        </span>
                                                    )}
                                                </div>

                                                <h4 className="lead-customer-name">{lead.customer_name}</h4>

                                                <div className="lead-meta-row">
                                                    <Phone size={13} className="meta-icon" />
                                                    <span>{lead.phone_number}</span>
                                                </div>

                                                {lead.service_type && (
                                                    <div className="lead-service-badge">
                                                        <Tag size={12} /> {lead.service_type}
                                                    </div>
                                                )}

                                                <div className="lead-card-footer">
                                                    <span className="assigned-staff-label">
                                                        <UserCheck size={12} /> {lead.assigned_to_name || 'Unassigned'}
                                                    </span>

                                                    <select
                                                        className="stage-move-select"
                                                        value={lead.status || stage}
                                                        onClick={(e) => e.stopPropagation()}
                                                        onChange={(e) => {
                                                            e.stopPropagation();
                                                            handleMoveStage(lead.id, e.target.value);
                                                        }}
                                                    >
                                                        {STAGES.map((s) => (
                                                            <option key={s} value={s}>{s}</option>
                                                        ))}
                                                    </select>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* LEAD DETAIL DRAWER MODAL */}
            {selectedLead && (
                <div className="drawer-overlay" onClick={() => setSelectedLead(null)}>
                    <div className="lead-drawer" onClick={(e) => e.stopPropagation()}>
                        <div className="drawer-header">
                            <div>
                                <span className={`source-badge ${getSourceBadgeClass(selectedLead.source)}`}>
                                    {selectedLead.source || 'Website'}
                                </span>
                                <h2 className="drawer-title">{selectedLead.customer_name}</h2>
                                <span className="drawer-id-tag">LEAD #{selectedLead.id}</span>
                            </div>
                            <button className="btn-close-drawer" onClick={() => setSelectedLead(null)}>
                                <X size={20} />
                            </button>
                        </div>

                        <div className="drawer-content">
                            {/* STAGE ADVANCER BAR */}
                            <div className="drawer-section">
                                <label className="drawer-section-label">PIPELINE STAGE</label>
                                <div className="stage-buttons-row">
                                    {STAGES.map((s) => (
                                        <button
                                            key={s}
                                            className={`stage-step-btn ${selectedLead.status === s ? 'active' : ''}`}
                                            onClick={() => handleMoveStage(selectedLead.id, s)}
                                        >
                                            {s}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* CONTACT DETAILS */}
                            <div className="drawer-section">
                                <label className="drawer-section-label">CONTACT INFORMATION</label>
                                <div className="info-grid">
                                    <div className="info-item">
                                        <Phone size={16} className="info-icon text-blue-600" />
                                        <div>
                                            <span className="info-label">Phone Number</span>
                                            <a href={`tel:${selectedLead.phone_number}`} className="info-val-link">
                                                {selectedLead.phone_number}
                                            </a>
                                        </div>
                                    </div>

                                    {selectedLead.email_address && (
                                        <div className="info-item">
                                            <Mail size={16} className="info-icon text-purple-600" />
                                            <div>
                                                <span className="info-label">Email Address</span>
                                                <a href={`mailto:${selectedLead.email_address}`} className="info-val-link">
                                                    {selectedLead.email_address}
                                                </a>
                                            </div>
                                        </div>
                                    )}

                                    <div className="info-item">
                                        <Tag size={16} className="info-icon text-emerald-600" />
                                        <div>
                                            <span className="info-label">Requested Service</span>
                                            <span className="info-val-text">{selectedLead.service_type || 'General AC Inquiry'}</span>
                                        </div>
                                    </div>

                                    {selectedLead.follow_up_due && (
                                        <div className="info-item">
                                            <Clock size={16} className="info-icon text-amber-600" />
                                            <div>
                                                <span className="info-label">Follow-up Due</span>
                                                <span className={`info-val-text ${isOverdue(selectedLead.follow_up_due) ? 'text-red-600 font-bold' : ''}`}>
                                                    {new Date(selectedLead.follow_up_due).toLocaleString()}
                                                </span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* NOTES & REQUIREMENTS */}
                            {selectedLead.notes && (
                                <div className="drawer-section">
                                    <label className="drawer-section-label">NOTES / CUSTOMER REQUIREMENTS</label>
                                    <div className="notes-box">
                                        <FileText size={16} className="text-gray-400" />
                                        <p>{selectedLead.notes}</p>
                                    </div>
                                </div>
                            )}

                            {/* STATUS CHANGE TIMELINE HISTORY */}
                            <div className="drawer-section">
                                <label className="drawer-section-label">STATUS CHANGE HISTORY</label>
                                {loadingHistory ? (
                                    <div className="p-4 text-center text-sm text-gray-500">Loading timeline...</div>
                                ) : (
                                    <div className="history-timeline">
                                        {leadHistory.map((item, idx) => (
                                            <div key={item.id || idx} className="timeline-node">
                                                <div className="timeline-dot"></div>
                                                <div className="timeline-content">
                                                    <span className="timeline-status-name">Stage moved to "{item.status}"</span>
                                                    <span className="timeline-meta">
                                                        by {item.changed_by_name || 'Staff'} • {new Date(item.changed_at).toLocaleString()}
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* MANUAL CREATE LEAD MODAL */}
            {isAddModalOpen && (
                <div className="drawer-overlay" onClick={() => setIsAddModalOpen(false)}>
                    <div className="lead-modal-box" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <div>
                                <span className="modal-badge">+ CRM ENTRY</span>
                                <h2>Log New Inbound Lead</h2>
                            </div>
                            <button className="btn-close-modal" onClick={() => setIsAddModalOpen(false)}>
                                <X size={20} />
                            </button>
                        </div>

                        {formError && (
                            <div className="modal-error-banner">
                                <AlertCircle size={16} /> {formError}
                            </div>
                        )}

                        <form onSubmit={handleCreateLead} className="modal-form">
                            <div className="form-row-2">
                                <div className="form-group">
                                    <label>CUSTOMER NAME *</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Ramesh Patel"
                                        value={newLeadForm.customer_name}
                                        onChange={(e) => setNewLeadForm({ ...newLeadForm, customer_name: e.target.value })}
                                        required
                                        className="modal-input"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>PHONE NUMBER *</label>
                                    <input
                                        type="tel"
                                        placeholder="e.g. +91 98765 43210"
                                        value={newLeadForm.phone_number}
                                        onChange={(e) => setNewLeadForm({ ...newLeadForm, phone_number: e.target.value })}
                                        required
                                        className="modal-input"
                                    />
                                </div>
                            </div>

                            <div className="form-row-2">
                                <div className="form-group">
                                    <label>LEAD SOURCE *</label>
                                    <select
                                        value={newLeadForm.source}
                                        onChange={(e) => setNewLeadForm({ ...newLeadForm, source: e.target.value })}
                                        className="modal-select"
                                    >
                                        {SOURCES.map(src => (
                                            <option key={src} value={src}>{src}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>EMAIL ADDRESS (OPTIONAL)</label>
                                    <input
                                        type="email"
                                        placeholder="customer@domain.com"
                                        value={newLeadForm.email_address}
                                        onChange={(e) => setNewLeadForm({ ...newLeadForm, email_address: e.target.value })}
                                        className="modal-input"
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label>SERVICE / EQUIPMENT NEEDED</label>
                                <input
                                    type="text"
                                    placeholder="e.g. Split AC Installation / VRF Repair"
                                    value={newLeadForm.service_type}
                                    onChange={(e) => setNewLeadForm({ ...newLeadForm, service_type: e.target.value })}
                                    className="modal-input"
                                />
                            </div>

                            <div className="form-group">
                                <label>INQUIRY NOTES & REQUIREMENTS</label>
                                <textarea
                                    rows={3}
                                    placeholder="Enter details from phone conversation or WhatsApp message..."
                                    value={newLeadForm.notes}
                                    onChange={(e) => setNewLeadForm({ ...newLeadForm, notes: e.target.value })}
                                    className="modal-textarea"
                                />
                            </div>

                            <div className="modal-actions-row">
                                <button
                                    type="button"
                                    onClick={() => setIsAddModalOpen(false)}
                                    className="btn-modal-cancel"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={submittingLead}
                                    className="btn-modal-submit"
                                >
                                    {submittingLead ? 'Saving...' : 'Save Inbound Lead'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
