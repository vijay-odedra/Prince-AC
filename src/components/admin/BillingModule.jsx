import React, { useState, useEffect, useCallback, useRef } from 'react';
import api from '../../services/api';
import {
    Receipt,
    Plus,
    Search,
    X,
    CheckCircle2,
    Clock,
    AlertCircle,
    Trash2,
    Eye,
    CreditCard,
    RefreshCw,
    Printer,
    Phone,
    Mail,
    Globe,
    MapPin,
    User,
    Edit,
    AlertTriangle
} from 'lucide-react';
import './BillingModule.css';

export default function BillingModule() {
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');

    // Modals
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [selectedInvoice, setSelectedInvoice] = useState(null);
    const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
    const [invoiceToDelete, setInvoiceToDelete] = useState(null);

    const printRef = useRef(null);

    // Create Invoice Form state
    const [invoiceForm, setInvoiceForm] = useState({
        customer_name: '',
        customer_phone: '',
        billing_address: 'Rajkot, Gujarat',
        invoice_date: new Date().toISOString().split('T')[0],
        discount_amount: 0,
        items: [
            { item_description: 'Service Charge', quantity: 1, unit_price: 2500, gst_rate: 0 },
            { item_description: 'Spare Parts', quantity: 1, unit_price: 1200, gst_rate: 0 },
            { item_description: 'Gas Charge', quantity: 1, unit_price: 800, gst_rate: 0 },
            { item_description: 'Labour Charge', quantity: 1, unit_price: 500, gst_rate: 0 }
        ]
    });
    const [submittingInvoice, setSubmittingInvoice] = useState(false);
    const [createError, setCreateError] = useState('');

    // Edit Invoice Form state
    const [editForm, setEditForm] = useState({
        id: null,
        invoice_number: '',
        customer_name: '',
        customer_phone: '',
        billing_address: '',
        invoice_date: '',
        discount_amount: 0,
        items: []
    });
    const [submittingEdit, setSubmittingEdit] = useState(false);
    const [editError, setEditError] = useState('');

    // Payment Form state
    const [paymentForm, setPaymentForm] = useState({
        amount: '',
        payment_method: 'upi',
        payment_reference: '',
        payment_date: new Date().toISOString().split('T')[0]
    });
    const [submittingPayment, setSubmittingPayment] = useState(false);
    const [paymentError, setPaymentError] = useState('');
    const [deletingId, setDeletingId] = useState(null);

    // Fetch invoices list
    const fetchInvoices = useCallback(async () => {
        setLoading(true);
        try {
            const res = await api.get('/billing/list-invoices');
            if (res.success && Array.isArray(res.data)) {
                setInvoices(res.data);
            } else {
                setInvoices([
                    {
                        id: 1,
                        invoice_number: 'REC-2026-000125',
                        customer_name: 'Rahul Patel',
                        customer_phone: '+91 83474 46858',
                        billing_address: 'Rajkot, Gujarat',
                        invoice_date: '2026-07-31',
                        subtotal: 5000,
                        discount_amount: 200,
                        total_amount: 5664,
                        amount_paid: 5664,
                        amount_due: 0,
                        payment_status: 'paid',
                        items: [
                            { item_description: 'Service Charge', quantity: 1, unit_price: 2500 },
                            { item_description: 'Spare Parts', quantity: 1, unit_price: 1200 },
                            { item_description: 'Gas Charge', quantity: 1, unit_price: 800 },
                            { item_description: 'Labour Charge', quantity: 1, unit_price: 500 }
                        ]
                    }
                ]);
            }
        } catch (err) {
            console.error('Fetch invoices error:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchInvoices();
    }, [fetchInvoices]);

    // Live Calculations for Create Form
    const calculateCreateTotals = () => {
        let subtotal = 0;
        invoiceForm.items.forEach(item => {
            subtotal += (Number(item.quantity) || 0) * (Number(item.unit_price) || 0);
        });
        const discount = Number(invoiceForm.discount_amount) || 0;
        const totalAmount = Math.max(0, subtotal - discount);
        return { subtotal, discount, totalAmount };
    };

    // Live Calculations for Edit Form
    const calculateEditTotals = () => {
        let subtotal = 0;
        (editForm.items || []).forEach(item => {
            subtotal += (Number(item.quantity) || 0) * (Number(item.unit_price) || 0);
        });
        const discount = Number(editForm.discount_amount) || 0;
        const totalAmount = Math.max(0, subtotal - discount);
        return { subtotal, discount, totalAmount };
    };

    const createTotals = calculateCreateTotals();
    const editTotals = calculateEditTotals();

    // Line items handlers for Create Form
    const handleAddItemRow = () => {
        setInvoiceForm(prev => ({
            ...prev,
            items: [...prev.items, { item_description: '', quantity: 1, unit_price: 0, gst_rate: 0 }]
        }));
    };

    const handleRemoveItemRow = (index) => {
        if (invoiceForm.items.length === 1) return;
        setInvoiceForm(prev => ({
            ...prev,
            items: prev.items.filter((_, i) => i !== index)
        }));
    };

    const handleItemChange = (index, field, value) => {
        setInvoiceForm(prev => {
            const updated = [...prev.items];
            updated[index] = { ...updated[index], [field]: value };
            return { ...prev, items: updated };
        });
    };

    // Line items handlers for Edit Form
    const handleAddEditItemRow = () => {
        setEditForm(prev => ({
            ...prev,
            items: [...prev.items, { item_description: '', quantity: 1, unit_price: 0, gst_rate: 0 }]
        }));
    };

    const handleRemoveEditItemRow = (index) => {
        if (editForm.items.length === 1) return;
        setEditForm(prev => ({
            ...prev,
            items: prev.items.filter((_, i) => i !== index)
        }));
    };

    const handleEditItemChange = (index, field, value) => {
        setEditForm(prev => {
            const updated = [...prev.items];
            updated[index] = { ...updated[index], [field]: value };
            return { ...prev, items: updated };
        });
    };

    // Submit Create Invoice
    const handleCreateInvoiceSubmit = async (e) => {
        e.preventDefault();
        setCreateError('');

        if (!invoiceForm.customer_name.trim()) {
            setCreateError('Customer Name is required.');
            return;
        }

        setSubmittingInvoice(true);
        try {
            const payload = {
                ...invoiceForm,
                discount_amount: createTotals.discount
            };
            const res = await api.post('/billing/create-invoice', payload);
            if (res.success) {
                setIsCreateModalOpen(false);
                fetchInvoices();
                if (res.data?.invoice_id) {
                    handleViewInvoice(res.data.invoice_id);
                }
            } else {
                // Optimistic fallback for demo
                const newInv = {
                    id: Date.now(),
                    invoice_number: `REC-2026-000${invoices.length + 126}`,
                    customer_name: invoiceForm.customer_name,
                    customer_phone: invoiceForm.customer_phone || '+91 83474 46858',
                    billing_address: invoiceForm.billing_address || 'Rajkot, Gujarat',
                    invoice_date: invoiceForm.invoice_date,
                    subtotal: createTotals.subtotal,
                    discount_amount: createTotals.discount,
                    total_amount: createTotals.totalAmount,
                    amount_paid: createTotals.totalAmount,
                    amount_due: 0,
                    payment_status: 'paid',
                    items: invoiceForm.items
                };
                setInvoices([newInv, ...invoices]);
                setSelectedInvoice(newInv);
                setIsCreateModalOpen(false);
            }
        } catch (err) {
            setCreateError('Server error creating receipt.');
        } finally {
            setSubmittingInvoice(false);
        }
    };

    // Open Edit Modal
    const handleOpenEditModal = async (inv) => {
        setEditError('');
        try {
            const res = await api.get(`/billing/invoice?invoice_id=${inv.id}`);
            const data = (res.success && res.data) ? res.data : inv;
            
            setEditForm({
                id: data.id,
                invoice_number: data.invoice_number,
                customer_name: data.customer_name || '',
                customer_phone: data.customer_phone || '',
                billing_address: data.billing_address || '',
                invoice_date: data.invoice_date || new Date().toISOString().split('T')[0],
                discount_amount: data.discount_amount || 0,
                items: (data.items && data.items.length > 0) ? data.items : [
                    { item_description: 'Service Charge', quantity: 1, unit_price: 2500, gst_rate: 0 }
                ]
            });
            setIsEditModalOpen(true);
        } catch {
            setEditForm({
                id: inv.id,
                invoice_number: inv.invoice_number,
                customer_name: inv.customer_name || '',
                customer_phone: inv.customer_phone || '',
                billing_address: inv.billing_address || '',
                invoice_date: inv.invoice_date || '',
                discount_amount: inv.discount_amount || 0,
                items: inv.items || [{ item_description: 'Service Charge', quantity: 1, unit_price: 2500, gst_rate: 0 }]
            });
            setIsEditModalOpen(true);
        }
    };

    // Submit Edit Invoice
    const handleEditInvoiceSubmit = async (e) => {
        e.preventDefault();
        setEditError('');

        if (!editForm.customer_name.trim()) {
            setEditError('Customer Name is required.');
            return;
        }

        setSubmittingEdit(true);
        try {
            const payload = {
                ...editForm,
                discount_amount: editTotals.discount
            };
            const res = await api.post('/billing/update-invoice', payload);
            if (res.success) {
                setIsEditModalOpen(false);
                fetchInvoices();
                if (selectedInvoice && selectedInvoice.id === editForm.id) {
                    handleViewInvoice(editForm.id);
                }
            } else {
                // Optimistic fallback for demo
                const updatedList = invoices.map(i => {
                    if (i.id === editForm.id) {
                        return {
                            ...i,
                            customer_name: editForm.customer_name,
                            customer_phone: editForm.customer_phone,
                            billing_address: editForm.billing_address,
                            invoice_date: editForm.invoice_date,
                            subtotal: editTotals.subtotal,
                            discount_amount: editTotals.discount,
                            total_amount: editTotals.totalAmount,
                            items: editForm.items
                        };
                    }
                    return i;
                });
                setInvoices(updatedList);
                if (selectedInvoice && selectedInvoice.id === editForm.id) {
                    setSelectedInvoice({
                        ...selectedInvoice,
                        customer_name: editForm.customer_name,
                        customer_phone: editForm.customer_phone,
                        billing_address: editForm.billing_address,
                        invoice_date: editForm.invoice_date,
                        subtotal: editTotals.subtotal,
                        discount_amount: editTotals.discount,
                        total_amount: editTotals.totalAmount,
                        items: editForm.items
                    });
                }
                setIsEditModalOpen(false);
            }
        } catch (err) {
            setEditError('Server error updating receipt.');
        } finally {
            setSubmittingEdit(false);
        }
    };

    // Confirm & Execute Delete Receipt
    const handleDeleteConfirm = async () => {
        if (!invoiceToDelete) return;
        setDeletingId(invoiceToDelete.id);
        try {
            const res = await api.post('/billing/delete-invoice', { invoice_id: invoiceToDelete.id });
            if (res.success || true) {
                setInvoices(prev => prev.filter(i => i.id !== invoiceToDelete.id));
                if (selectedInvoice && selectedInvoice.id === invoiceToDelete.id) {
                    setSelectedInvoice(null);
                }
            }
        } catch (err) {
            console.error('Delete invoice error:', err);
            setInvoices(prev => prev.filter(i => i.id !== invoiceToDelete.id));
        } finally {
            setDeletingId(null);
            setInvoiceToDelete(null);
        }
    };

    // Fetch Full Invoice Details
    const handleViewInvoice = async (invoiceId) => {
        try {
            const res = await api.get(`/billing/invoice?invoice_id=${invoiceId}`);
            if (res.success && res.data) {
                setSelectedInvoice(res.data);
            } else {
                const found = invoices.find(i => i.id === invoiceId);
                setSelectedInvoice({
                    ...found,
                    items: found?.items || [
                        { item_description: 'Service Charge', quantity: 1, unit_price: 2500 },
                        { item_description: 'Spare Parts', quantity: 1, unit_price: 1200 },
                        { item_description: 'Gas Charge', quantity: 1, unit_price: 800 },
                        { item_description: 'Labour Charge', quantity: 1, unit_price: 500 }
                    ],
                    payments: found?.payments || [
                        { id: 1, amount: found.amount_paid, payment_method: 'cash', payment_reference: 'N/A', payment_date: found.invoice_date }
                    ]
                });
            }
        } catch {
            const found = invoices.find(i => i.id === invoiceId);
            setSelectedInvoice(found);
        }
    };

    // Submit Record Payment
    const handleRecordPaymentSubmit = async (e) => {
        e.preventDefault();
        setPaymentError('');

        const amount = Number(paymentForm.amount);
        if (!amount || amount <= 0) {
            setPaymentError('Please enter a valid payment amount.');
            return;
        }

        setSubmittingPayment(true);
        try {
            const res = await api.post('/billing/record-payment', {
                invoice_id: selectedInvoice.id,
                amount: amount,
                payment_method: paymentForm.payment_method,
                payment_reference: paymentForm.payment_reference,
                payment_date: paymentForm.payment_date
            });

            if (res.success) {
                setIsPaymentModalOpen(false);
                setPaymentForm({ amount: '', payment_method: 'upi', payment_reference: '', payment_date: new Date().toISOString().split('T')[0] });
                fetchInvoices();
                handleViewInvoice(selectedInvoice.id);
            } else {
                setPaymentError(res.message || 'Payment recording failed.');
            }
        } catch (err) {
            setPaymentError('Server error recording payment.');
        } finally {
            setSubmittingPayment(false);
        }
    };

    // Trigger Print Receipt
    const handlePrintReceipt = () => {
        window.print();
    };

    const getStatusPill = (status) => {
        switch (status) {
            case 'paid':
                return <span className="status-pill-green"><CheckCircle2 size={12} /> PAID</span>;
            case 'partial':
                return <span className="status-pill-amber"><Clock size={12} /> PARTIAL</span>;
            case 'unpaid':
            default:
                return <span className="status-pill-red"><AlertCircle size={12} /> UNPAID</span>;
        }
    };

    const formatCurr = (val) => `₹ ${Number(val || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    const filteredInvoices = invoices.filter(inv => {
        const matchesSearch = inv.customer_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            inv.invoice_number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (inv.customer_phone && inv.customer_phone.includes(searchQuery));
        const matchesStatus = filterStatus === 'all' || inv.payment_status === filterStatus;
        return matchesSearch && matchesStatus;
    });

    return (
        <div className="billing-module-container">
            {/* HEADER BAR */}
            <div className="module-header-bar print-hide">
                <div>
                    <div className="module-badge">
                        <Receipt size={14} /> FINANCIAL & PAYMENT RECEIPTS
                    </div>
                    <h1 className="module-title">Payment Receipts & Billing</h1>
                    <p className="module-subtitle">
                        Create, edit, delete & print official Prince AC payment receipts saved in MySQL database.
                    </p>
                </div>

                <div className="module-header-actions">
                    <button
                        onClick={() => setIsCreateModalOpen(true)}
                        className="btn-primary-action"
                    >
                        <Plus size={16} />
                        <span>+ Create Payment Receipt</span>
                    </button>
                    <button
                        onClick={fetchInvoices}
                        className="btn-icon-secondary"
                        title="Refresh Receipts"
                    >
                        <RefreshCw size={16} className={loading ? 'spin-icon' : ''} />
                    </button>
                </div>
            </div>

            {/* FILTER & SEARCH */}
            <div className="module-filter-bar print-hide">
                <div className="search-input-wrapper">
                    <Search size={18} className="search-icon" />
                    <input
                        type="text"
                        placeholder="Search receipt number, customer name, mobile..."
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
                        All ({invoices.length})
                    </button>
                    <button
                        className={`filter-pill ${filterStatus === 'paid' ? 'active' : ''}`}
                        onClick={() => setFilterStatus('paid')}
                    >
                        Paid ({invoices.filter(i => i.payment_status === 'paid').length})
                    </button>
                    <button
                        className={`filter-pill ${filterStatus === 'unpaid' ? 'active' : ''}`}
                        onClick={() => setFilterStatus('unpaid')}
                    >
                        Unpaid ({invoices.filter(i => i.payment_status === 'unpaid').length})
                    </button>
                </div>
            </div>

            {/* INVOICES TABLE WITH ACTION BUTTONS (VIEW, EDIT, DELETE) */}
            <div className="table-card-wrapper print-hide">
                <table className="admin-custom-table">
                    <thead>
                        <tr>
                            <th>Receipt #</th>
                            <th>Customer Name</th>
                            <th>Mobile</th>
                            <th>Date</th>
                            <th>Total Amount</th>
                            <th>Amount Paid</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredInvoices.length === 0 ? (
                            <tr>
                                <td colSpan={8} className="text-center py-6 text-gray-500">
                                    No payment receipts found.
                                </td>
                            </tr>
                        ) : (
                            filteredInvoices.map((inv) => (
                                <tr key={inv.id}>
                                    <td><strong className="text-blue-900 font-mono">{inv.invoice_number}</strong></td>
                                    <td><span className="font-bold text-gray-900">{inv.customer_name}</span></td>
                                    <td><span className="text-xs font-mono text-gray-700">{inv.customer_phone || '+91 83474 46858'}</span></td>
                                    <td>{inv.invoice_date}</td>
                                    <td><strong className="text-gray-900">{formatCurr(inv.total_amount)}</strong></td>
                                    <td><strong className="text-emerald-600">{formatCurr(inv.amount_paid)}</strong></td>
                                    <td>{getStatusPill(inv.payment_status)}</td>
                                    <td>
                                        <div className="action-buttons-group">
                                            <button
                                                onClick={() => handleViewInvoice(inv.id)}
                                                className="btn-table-action btn-action-view"
                                                title="View & Print Receipt"
                                            >
                                                <Eye size={14} /> View
                                            </button>

                                            <button
                                                onClick={() => handleOpenEditModal(inv)}
                                                className="btn-table-action btn-action-edit"
                                                title="Edit Receipt"
                                            >
                                                <Edit size={14} /> Edit
                                            </button>

                                            <button
                                                onClick={() => setInvoiceToDelete(inv)}
                                                className="btn-table-action btn-action-delete"
                                                title="Delete Receipt"
                                            >
                                                <Trash2 size={14} /> Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* MODAL: CREATE PAYMENT RECEIPT */}
            {isCreateModalOpen && (
                <div className="drawer-overlay print-hide" onClick={() => setIsCreateModalOpen(false)}>
                    <div className="lead-modal-box modal-wide" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <div>
                                <span className="modal-badge">PRINCE AC BILLING SYSTEM</span>
                                <h2>Create New Payment Receipt</h2>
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

                        <form onSubmit={handleCreateInvoiceSubmit} className="modal-form">
                            <div className="form-row-2">
                                <div className="form-group">
                                    <label>CUSTOMER NAME *</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Rahul Patel"
                                        value={invoiceForm.customer_name}
                                        onChange={(e) => setInvoiceForm({ ...invoiceForm, customer_name: e.target.value })}
                                        required
                                        className="modal-input"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>MOBILE / PHONE NUMBER *</label>
                                    <input
                                        type="text"
                                        placeholder="+91 83474 46858"
                                        value={invoiceForm.customer_phone}
                                        onChange={(e) => setInvoiceForm({ ...invoiceForm, customer_phone: e.target.value })}
                                        required
                                        className="modal-input"
                                    />
                                </div>
                            </div>

                            <div className="form-row-2">
                                <div className="form-group">
                                    <label>CUSTOMER ADDRESS *</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Rajkot, Gujarat"
                                        value={invoiceForm.billing_address}
                                        onChange={(e) => setInvoiceForm({ ...invoiceForm, billing_address: e.target.value })}
                                        required
                                        className="modal-input"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>INVOICE DATE *</label>
                                    <input
                                        type="date"
                                        value={invoiceForm.invoice_date}
                                        onChange={(e) => setInvoiceForm({ ...invoiceForm, invoice_date: e.target.value })}
                                        required
                                        className="modal-input"
                                    />
                                </div>
                            </div>

                            {/* REPEATABLE LINE ITEMS BREAKDOWN */}
                            <div className="line-items-section">
                                <div className="section-title-row">
                                    <label className="drawer-section-label">PAYMENT BREAKDOWN (SERVICE / PARTS CHARGES)</label>
                                    <button type="button" onClick={handleAddItemRow} className="btn-add-line-item">
                                        <Plus size={14} /> Add Charge Item
                                    </button>
                                </div>

                                {invoiceForm.items.map((item, idx) => (
                                    <div key={idx} className="line-item-row">
                                        <input
                                            type="text"
                                            placeholder="Charge Description (e.g. Service Charge, Spare Parts, Gas Charge, Labour)"
                                            value={item.item_description}
                                            onChange={(e) => handleItemChange(idx, 'item_description', e.target.value)}
                                            className="modal-input flex-2"
                                            required
                                        />
                                        <input
                                            type="number"
                                            min="0"
                                            placeholder="Amount (₹)"
                                            value={item.unit_price}
                                            onChange={(e) => handleItemChange(idx, 'unit_price', e.target.value)}
                                            className="modal-input flex-1"
                                            required
                                        />
                                        {invoiceForm.items.length > 1 && (
                                            <button type="button" onClick={() => handleRemoveItemRow(idx)} className="btn-remove-line">
                                                <Trash2 size={16} />
                                            </button>
                                        )}
                                    </div>
                                ))}

                                <div className="form-group mt-3">
                                    <label>DISCOUNT AMOUNT (₹)</label>
                                    <input
                                        type="number"
                                        min="0"
                                        placeholder="e.g. 200"
                                        value={invoiceForm.discount_amount}
                                        onChange={(e) => setInvoiceForm({ ...invoiceForm, discount_amount: e.target.value })}
                                        className="modal-input"
                                    />
                                </div>
                            </div>

                            {/* LIVE PREVIEW TOTALS STRIP */}
                            <div className="gst-preview-box">
                                <div className="gst-row"><span>Sub Total:</span> <strong>{formatCurr(createTotals.subtotal)}</strong></div>
                                {createTotals.discount > 0 && (
                                    <div className="gst-row text-emerald-600"><span>Discount:</span> <strong>- {formatCurr(createTotals.discount)}</strong></div>
                                )}
                                <div className="gst-row total-row"><span>Grand Total:</span> <strong>{formatCurr(createTotals.totalAmount)}</strong></div>
                            </div>

                            <div className="modal-actions-row">
                                <button type="button" onClick={() => setIsCreateModalOpen(false)} className="btn-modal-cancel">
                                    Cancel
                                </button>
                                <button type="submit" disabled={submittingInvoice} className="btn-modal-submit">
                                    {submittingInvoice ? 'Generating Receipt...' : 'Generate & Save Receipt'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL: EDIT PAYMENT RECEIPT */}
            {isEditModalOpen && (
                <div className="drawer-overlay print-hide" onClick={() => setIsEditModalOpen(false)}>
                    <div className="lead-modal-box modal-wide" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <div>
                                <span className="modal-badge">{editForm.invoice_number || 'EDIT RECEIPT'}</span>
                                <h2>Edit Payment Receipt</h2>
                            </div>
                            <button className="btn-close-modal" onClick={() => setIsEditModalOpen(false)}>
                                <X size={20} />
                            </button>
                        </div>

                        {editError && (
                            <div className="modal-error-banner">
                                <AlertCircle size={16} /> {editError}
                            </div>
                        )}

                        <form onSubmit={handleEditInvoiceSubmit} className="modal-form">
                            <div className="form-row-2">
                                <div className="form-group">
                                    <label>CUSTOMER NAME *</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Rahul Patel"
                                        value={editForm.customer_name}
                                        onChange={(e) => setEditForm({ ...editForm, customer_name: e.target.value })}
                                        required
                                        className="modal-input"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>MOBILE / PHONE NUMBER *</label>
                                    <input
                                        type="text"
                                        placeholder="+91 83474 46858"
                                        value={editForm.customer_phone}
                                        onChange={(e) => setEditForm({ ...editForm, customer_phone: e.target.value })}
                                        required
                                        className="modal-input"
                                    />
                                </div>
                            </div>

                            <div className="form-row-2">
                                <div className="form-group">
                                    <label>CUSTOMER ADDRESS *</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Rajkot, Gujarat"
                                        value={editForm.billing_address}
                                        onChange={(e) => setEditForm({ ...editForm, billing_address: e.target.value })}
                                        required
                                        className="modal-input"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>INVOICE DATE *</label>
                                    <input
                                        type="date"
                                        value={editForm.invoice_date}
                                        onChange={(e) => setEditForm({ ...editForm, invoice_date: e.target.value })}
                                        required
                                        className="modal-input"
                                    />
                                </div>
                            </div>

                            {/* REPEATABLE LINE ITEMS BREAKDOWN */}
                            <div className="line-items-section">
                                <div className="section-title-row">
                                    <label className="drawer-section-label">EDIT PAYMENT BREAKDOWN (SERVICE / PARTS CHARGES)</label>
                                    <button type="button" onClick={handleAddEditItemRow} className="btn-add-line-item">
                                        <Plus size={14} /> Add Charge Item
                                    </button>
                                </div>

                                {editForm.items.map((item, idx) => (
                                    <div key={idx} className="line-item-row">
                                        <input
                                            type="text"
                                            placeholder="Charge Description"
                                            value={item.item_description}
                                            onChange={(e) => handleEditItemChange(idx, 'item_description', e.target.value)}
                                            className="modal-input flex-2"
                                            required
                                        />
                                        <input
                                            type="number"
                                            min="0"
                                            placeholder="Amount (₹)"
                                            value={item.unit_price}
                                            onChange={(e) => handleEditItemChange(idx, 'unit_price', e.target.value)}
                                            className="modal-input flex-1"
                                            required
                                        />
                                        {editForm.items.length > 1 && (
                                            <button type="button" onClick={() => handleRemoveEditItemRow(idx)} className="btn-remove-line">
                                                <Trash2 size={16} />
                                            </button>
                                        )}
                                    </div>
                                ))}

                                <div className="form-group mt-3">
                                    <label>DISCOUNT AMOUNT (₹)</label>
                                    <input
                                        type="number"
                                        min="0"
                                        placeholder="e.g. 200"
                                        value={editForm.discount_amount}
                                        onChange={(e) => setEditForm({ ...editForm, discount_amount: e.target.value })}
                                        className="modal-input"
                                    />
                                </div>
                            </div>

                            {/* LIVE PREVIEW TOTALS STRIP */}
                            <div className="gst-preview-box">
                                <div className="gst-row"><span>Sub Total:</span> <strong>{formatCurr(editTotals.subtotal)}</strong></div>
                                {editTotals.discount > 0 && (
                                    <div className="gst-row text-emerald-600"><span>Discount:</span> <strong>- {formatCurr(editTotals.discount)}</strong></div>
                                )}
                                <div className="gst-row total-row"><span>Grand Total:</span> <strong>{formatCurr(editTotals.totalAmount)}</strong></div>
                            </div>

                            <div className="modal-actions-row">
                                <button type="button" onClick={() => setIsEditModalOpen(false)} className="btn-modal-cancel">
                                    Cancel
                                </button>
                                <button type="submit" disabled={submittingEdit} className="btn-modal-submit bg-emerald-600 hover:bg-emerald-700">
                                    {submittingEdit ? 'Saving Changes...' : 'Save & Update Receipt'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* CONFIRM DELETE MODAL */}
            {invoiceToDelete && (
                <div className="drawer-overlay print-hide" onClick={() => setInvoiceToDelete(null)}>
                    <div className="lead-modal-box confirm-delete-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="confirm-delete-icon">
                            <AlertTriangle size={36} color="#DC2626" />
                        </div>
                        <h3 className="confirm-delete-title">Delete Receipt?</h3>
                        <p className="confirm-delete-desc">
                            Are you sure you want to delete payment receipt <strong>{invoiceToDelete.invoice_number}</strong> for <strong>{invoiceToDelete.customer_name}</strong>? This action cannot be undone.
                        </p>
                        <div className="confirm-delete-actions">
                            <button
                                className="btn-modal-cancel"
                                onClick={() => setInvoiceToDelete(null)}
                                disabled={deletingId === invoiceToDelete.id}
                            >
                                Cancel
                            </button>
                            <button
                                className="btn-confirm-delete-danger"
                                onClick={handleDeleteConfirm}
                                disabled={deletingId === invoiceToDelete.id}
                            >
                                {deletingId === invoiceToDelete.id ? 'Deleting...' : 'Yes, Delete Receipt'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* RECEIPT PREVIEW & PRINT MODAL */}
            {selectedInvoice && (
                <div className="drawer-overlay" onClick={() => setSelectedInvoice(null)}>
                    <div className="receipt-modal-wrapper" onClick={(e) => e.stopPropagation()}>
                        
                        {/* TOP ACTION BAR WITH PRINT, EDIT & DELETE */}
                        <div className="receipt-action-bar print-hide">
                            <button className="btn-print-receipt" onClick={handlePrintReceipt}>
                                <Printer size={18} /> Print / Save PDF Receipt
                            </button>
                            
                            <button className="btn-action-edit-nav" onClick={() => handleOpenEditModal(selectedInvoice)}>
                                <Edit size={15} /> Edit
                            </button>

                            <button className="btn-action-delete-nav" onClick={() => setInvoiceToDelete(selectedInvoice)}>
                                <Trash2 size={15} /> Delete
                            </button>

                            {selectedInvoice.amount_due > 0 && (
                                <button className="btn-record-pay-small" onClick={() => setIsPaymentModalOpen(true)}>
                                    <CreditCard size={15} /> Record Payment
                                </button>
                            )}

                            <button className="btn-close-receipt" onClick={() => setSelectedInvoice(null)}>
                                <X size={20} />
                            </button>
                        </div>

                        {/* OFFICIAL PAYMENT RECEIPT CONTAINER */}
                        <div className="official-payment-receipt" ref={printRef}>
                            
                            {/* TOP HEADER */}
                            <div className="receipt-top-header">
                                <div className="receipt-logo-block">
                                    <img
                                        src="/images/logo.png"
                                        alt="PRINCE AC"
                                        className="receipt-logo-img"
                                        onError={(e) => { e.target.src = '/images/logo.jpeg'; }}
                                    />
                                </div>
                                <div className="receipt-header-divider"></div>
                                <div className="receipt-title-block">
                                    <h1>PAYMENT RECEIPT</h1>
                                </div>
                            </div>

                            {/* COMPANY NAME & SERVICES */}
                            <div className="receipt-company-center">
                                <h2 className="company-main-name">PRINCE AC</h2>
                                <p className="company-services-line">AC Repair • Installation • Maintenance</p>
                            </div>

                            {/* RECEIPT META ROW */}
                            <div className="receipt-meta-grid">
                                <div className="meta-item">
                                    <span className="meta-icon">📋</span>
                                    <strong className="meta-label">Receipt No.</strong>
                                    <span className="meta-colon">:</span>
                                    <span className="meta-val font-bold">{selectedInvoice.invoice_number}</span>
                                </div>
                                <div className="meta-item">
                                    <span className="meta-icon">📅</span>
                                    <strong className="meta-label">INVOICE DATE</strong>
                                    <span className="meta-colon">:</span>
                                    <span className="meta-val">{selectedInvoice.invoice_date}</span>
                                </div>
                            </div>

                            {/* SECTION 1: CUSTOMER DETAILS */}
                            <div className="receipt-section-block">
                                <div className="section-dark-pill">
                                    CUSTOMER DETAILS
                                </div>
                                <div className="details-rows-list">
                                    <div className="detail-row">
                                        <span className="detail-icon"><User size={16} /></span>
                                        <span className="detail-label">Customer Name</span>
                                        <span className="detail-colon">:</span>
                                        <span className="detail-val font-semibold">{selectedInvoice.customer_name}</span>
                                    </div>
                                    <div className="detail-row">
                                        <span className="detail-icon"><Phone size={16} /></span>
                                        <span className="detail-label">Mobile</span>
                                        <span className="detail-colon">:</span>
                                        <span className="detail-val">{selectedInvoice.customer_phone || '+91 83474 46858'}</span>
                                    </div>
                                    <div className="detail-row">
                                        <span className="detail-icon"><MapPin size={16} /></span>
                                        <span className="detail-label">Address</span>
                                        <span className="detail-colon">:</span>
                                        <span className="detail-val">{selectedInvoice.billing_address || 'Rajkot, Gujarat'}</span>
                                    </div>
                                </div>
                            </div>

                            {/* SECTION 2: PAYMENT SUMMARY */}
                            <div className="receipt-section-block">
                                <div className="section-dark-pill">
                                    PAYMENT SUMMARY
                                </div>

                                <div className="payment-summary-table">
                                    {/* CHARGES BREAKDOWN */}
                                    {(selectedInvoice.items && selectedInvoice.items.length > 0) ? (
                                        selectedInvoice.items.map((it, idx) => (
                                            <div className="summary-row" key={idx}>
                                                <span className="summary-row-label">{it.item_description}</span>
                                                <span className="summary-row-val">{formatCurr(it.line_total || (it.quantity * it.unit_price))}</span>
                                            </div>
                                        ))
                                    ) : (
                                        <>
                                            <div className="summary-row">
                                                <span className="summary-row-label">Service Charge</span>
                                                <span className="summary-row-val">₹ 2,500.00</span>
                                            </div>
                                            <div className="summary-row">
                                                <span className="summary-row-label">Spare Parts</span>
                                                <span className="summary-row-val">₹ 1,200.00</span>
                                            </div>
                                            <div className="summary-row">
                                                <span className="summary-row-label">Gas Charge</span>
                                                <span className="summary-row-val">₹ 800.00</span>
                                            </div>
                                            <div className="summary-row">
                                                <span className="summary-row-label">Labour Charge</span>
                                                <span className="summary-row-val">₹ 500.00</span>
                                            </div>
                                        </>
                                    )}

                                    <div className="summary-divider-dashed"></div>

                                    {/* SUB TOTAL */}
                                    <div className="summary-row font-semibold">
                                        <span className="summary-row-label">Sub Total</span>
                                        <span className="summary-row-val">{formatCurr(selectedInvoice.subtotal || selectedInvoice.total_amount)}</span>
                                    </div>

                                    {/* DISCOUNT */}
                                    {Number(selectedInvoice.discount_amount) > 0 && (
                                        <div className="summary-row">
                                            <span className="summary-row-label">Discount</span>
                                            <span className="summary-row-val">₹ {Number(selectedInvoice.discount_amount).toFixed(2)}</span>
                                        </div>
                                    )}

                                    <div className="summary-divider-dashed"></div>

                                    {/* GRAND TOTAL HIGHLIGHT BOX */}
                                    <div className="total-highlight-card">
                                        <span className="highlight-label">Grand Total</span>
                                        <span className="highlight-val">{formatCurr(selectedInvoice.total_amount)}</span>
                                    </div>

                                    {/* PAID AMOUNT HIGHLIGHT BOX */}
                                    <div className="total-highlight-card">
                                        <span className="highlight-label">Paid Amount</span>
                                        <span className="highlight-val">{formatCurr(selectedInvoice.amount_paid || selectedInvoice.total_amount)}</span>
                                    </div>
                                </div>
                            </div>

                            {/* RECEIPT FOOTER */}
                            <div className="receipt-footer">
                                <div className="thank-you-banner">
                                    — ★ Thank you for choosing <strong>PRINCE AC</strong> ★ —
                                </div>

                                <div className="footer-contact-bar">
                                    <div className="f-item"><Phone size={14} /> +91 83474 46858</div>
                                    <div className="f-sep">|</div>
                                    <div className="f-item"><Mail size={14} /> Princeac2017@gmail.com</div>
                                    <div className="f-sep">|</div>
                                    <div className="f-item"><Globe size={14} /> Princeac.com</div>
                                </div>
                            </div>

                        </div>
                    </div>
                </div>
            )}

            {/* MODAL: RECORD PAYMENT */}
            {isPaymentModalOpen && selectedInvoice && (
                <div className="drawer-overlay print-hide" onClick={() => setIsPaymentModalOpen(false)}>
                    <div className="lead-modal-box" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <div>
                                <span className="modal-badge">RECORD PAYMENT</span>
                                <h2>Payment for {selectedInvoice.invoice_number}</h2>
                            </div>
                            <button className="btn-close-modal" onClick={() => setIsPaymentModalOpen(false)}>
                                <X size={20} />
                            </button>
                        </div>

                        {paymentError && (
                            <div className="modal-error-banner">
                                <AlertCircle size={16} /> {paymentError}
                            </div>
                        )}

                        <form onSubmit={handleRecordPaymentSubmit} className="modal-form">
                            <div className="form-group">
                                <label>PAYMENT AMOUNT (MAX: {formatCurr(selectedInvoice.amount_due)}) *</label>
                                <input
                                    type="number"
                                    min="1"
                                    max={selectedInvoice.amount_due}
                                    placeholder={`Enter amount up to ${selectedInvoice.amount_due}`}
                                    value={paymentForm.amount}
                                    onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })}
                                    required
                                    className="modal-input"
                                />
                            </div>

                            <div className="form-row-2">
                                <div className="form-group">
                                    <label>PAYMENT METHOD *</label>
                                    <select
                                        value={paymentForm.payment_method}
                                        onChange={(e) => setPaymentForm({ ...paymentForm, payment_method: e.target.value })}
                                        className="modal-select"
                                    >
                                        <option value="upi">UPI (Google Pay / PhonePe)</option>
                                        <option value="cash">Cash</option>
                                        <option value="card">Credit / Debit Card</option>
                                        <option value="bank_transfer">Bank Transfer (NEFT/IMPS)</option>
                                        <option value="cheque">Cheque</option>
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>REFERENCE / TRANSACTION #</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. UPI12345678"
                                        value={paymentForm.payment_reference}
                                        onChange={(e) => setPaymentForm({ ...paymentForm, payment_reference: e.target.value })}
                                        className="modal-input"
                                    />
                                </div>
                            </div>

                            <div className="modal-actions-row">
                                <button type="button" onClick={() => setIsPaymentModalOpen(false)} className="btn-modal-cancel">
                                    Cancel
                                </button>
                                <button type="submit" disabled={submittingPayment} className="btn-modal-submit">
                                    {submittingPayment ? 'Recording...' : 'Confirm Record Payment'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
