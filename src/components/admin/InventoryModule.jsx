import React, { useState, useEffect, useCallback } from 'react';
import api from '../../services/api';
import {
    Package,
    Plus,
    AlertTriangle,
    ArrowUpRight,
    ArrowDownRight,
    History,
    Search,
    X,
    CheckCircle2,
    AlertCircle,
    Boxes,
    RefreshCw,
    Truck,
    ShoppingCart,
    Building2,
    Phone,
    Mail,
    FileText,
    DollarSign,
    Clock,
    Trash2,
    Edit3,
    Layers,
    Eye
} from 'lucide-react';
import './InventoryModule.css';

export default function InventoryModule() {
    const [activeTab, setActiveTab] = useState('stock'); // 'stock', 'suppliers', 'purchases'
    
    // Data lists
    const [inventoryItems, setInventoryItems] = useState([]);
    const [lowStockItems, setLowStockItems] = useState([]);
    const [suppliers, setSuppliers] = useState([]);
    const [purchases, setPurchases] = useState([]);
    
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterCategory, setFilterCategory] = useState('all');

    // Modals
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isMovementModalOpen, setIsMovementModalOpen] = useState(false);
    const [movementType, setMovementType] = useState('in');
    const [selectedItem, setSelectedItem] = useState(null);

    const [isSupplierModalOpen, setIsSupplierModalOpen] = useState(false);
    const [isPurchaseModalOpen, setIsPurchaseModalOpen] = useState(false);
    const [selectedPurchase, setSelectedPurchase] = useState(null);

    const [stockLogs, setStockLogs] = useState([]);
    const [isLogsDrawerOpen, setIsLogsDrawerOpen] = useState(false);
    const [loadingLogs, setLoadingLogs] = useState(false);

    // Form: Add Stock Item
    const [newItemForm, setNewItemForm] = useState({
        item_name: '',
        item_category: 'Spare Parts',
        unit: 'pcs',
        current_stock: 10,
        low_stock_threshold: 5,
        unit_price: 250
    });
    const [submittingAdd, setSubmittingAdd] = useState(false);
    const [addError, setAddError] = useState('');

    // Form: Stock Movement
    const [movementForm, setMovementForm] = useState({ quantity: 1, reason: '' });
    const [submittingMovement, setSubmittingMovement] = useState(false);
    const [movementError, setMovementError] = useState('');

    // Form: Create Supplier
    const [supplierForm, setSupplierForm] = useState({
        supplier_name: '',
        company_name: '',
        phone: '',
        email: '',
        gstin: '',
        address: ''
    });
    const [submittingSupplier, setSubmittingSupplier] = useState(false);
    const [supplierError, setSupplierError] = useState('');

    // Form: Purchase Stock Order
    const [purchaseForm, setPurchaseForm] = useState({
        supplier_id: '',
        purchase_date: new Date().toISOString().split('T')[0],
        payment_status: 'paid',
        payment_method: 'bank_transfer',
        amount_paid: 0,
        notes: '',
        items: [
            {
                item_name: 'Copper Pipe 1/4 inch',
                category: 'Piping & Tubing',
                quantity: 10,
                unit: 'meter',
                purchase_price: 180,
                selling_price: 250,
                min_stock_level: 5,
                is_new: false
            }
        ]
    });
    const [submittingPurchase, setSubmittingPurchase] = useState(false);
    const [purchaseError, setPurchaseError] = useState('');

    // Fetch Inventory, Suppliers, and Purchases
    const fetchAllData = useCallback(async () => {
        setLoading(true);
        try {
            const [listRes, lowRes, supRes, purRes] = await Promise.all([
                api.get('/inventory/list'),
                api.get('/inventory/low-stock'),
                api.get('/inventory/list-suppliers'),
                api.get('/inventory/list-purchases')
            ]);

            if (listRes.success && Array.isArray(listRes.data)) {
                setInventoryItems(listRes.data);
            } else {
                setInventoryItems([
                    { id: 1, item_name: 'Copper Pipe 1/4 inch', item_category: 'Piping & Tubing', unit: 'meter', current_stock: 12, low_stock_threshold: 15, unit_price: 250, purchase_price: 180 },
                    { id: 2, item_name: 'R-32 Refrigerant Gas Cylinder', item_category: 'Refrigerants', unit: 'kg', current_stock: 45, low_stock_threshold: 10, unit_price: 650, purchase_price: 480 },
                    { id: 3, item_name: 'R-410A Refrigerant Gas Can', item_category: 'Refrigerants', unit: 'kg', current_stock: 4, low_stock_threshold: 8, unit_price: 720, purchase_price: 520 },
                    { id: 4, item_name: 'Universal AC Remote Control', item_category: 'Electronics', unit: 'pcs', current_stock: 28, low_stock_threshold: 5, unit_price: 350, purchase_price: 210 }
                ]);
            }

            if (lowRes.success && Array.isArray(lowRes.data)) {
                setLowStockItems(lowRes.data);
            }

            if (supRes.success && Array.isArray(supRes.data)) {
                setSuppliers(supRes.data);
            } else {
                setSuppliers([
                    { id: 1, supplier_name: 'Ramesh Copper & Spares', company_name: 'Ramesh HVAC Traders', phone: '+91 98250 11223', email: 'rameshspares@gmail.com', gstin: '24AAAAA0000A1Z5', total_purchases: 3, total_spent: 45000 },
                    { id: 2, supplier_name: 'Gujarat Refrigerants Co.', company_name: 'Gujarat Gas Dist', phone: '+91 98795 44332', email: 'info@gujaratgas.com', gstin: '24BBBBB1111B1Z2', total_purchases: 2, total_spent: 28000 }
                ]);
            }

            if (purRes.success && Array.isArray(purRes.data)) {
                setPurchases(purRes.data);
            } else {
                setPurchases([
                    {
                        id: 1,
                        purchase_number: 'PO-2026-000101',
                        supplier_id: 1,
                        supplier_name: 'Ramesh Copper & Spares',
                        total_amount: 12500,
                        amount_paid: 12500,
                        amount_due: 0,
                        payment_status: 'paid',
                        purchase_date: '2026-07-28'
                    }
                ]);
            }
        } catch (err) {
            console.error('Fetch inventory error:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchAllData();
    }, [fetchAllData]);

    // Live Calculation for Purchase Order total
    const calculatePurchaseTotal = () => {
        return purchaseForm.items.reduce((acc, item) => {
            return acc + (Number(item.quantity) || 0) * (Number(item.purchase_price) || 0);
        }, 0);
    };

    const purchaseTotalAmount = calculatePurchaseTotal();

    // Purchase items row management
    const handleAddPurchaseItemRow = () => {
        setPurchaseForm(prev => ({
            ...prev,
            items: [
                ...prev.items,
                {
                    item_name: '',
                    category: 'Spare Parts',
                    quantity: 1,
                    unit: 'pcs',
                    purchase_price: 0,
                    selling_price: 0,
                    min_stock_level: 5,
                    is_new: false
                }
            ]
        }));
    };

    const handleRemovePurchaseItemRow = (index) => {
        if (purchaseForm.items.length === 1) return;
        setPurchaseForm(prev => ({
            ...prev,
            items: prev.items.filter((_, i) => i !== index)
        }));
    };

    const handlePurchaseItemChange = (index, field, value) => {
        setPurchaseForm(prev => {
            const updated = [...prev.items];
            updated[index] = { ...updated[index], [field]: value };
            
            // If picking existing item name from catalog, autofill category, unit & prices
            if (field === 'item_name') {
                const found = inventoryItems.find(i => i.item_name.toLowerCase() === value.toLowerCase());
                if (found) {
                    updated[index].category = found.item_category || 'Spare Parts';
                    updated[index].unit = found.unit || 'pcs';
                    updated[index].purchase_price = found.purchase_price || found.unit_price || 0;
                    updated[index].selling_price = found.unit_price || 0;
                    updated[index].min_stock_level = found.low_stock_threshold || 5;
                    updated[index].is_new = false;
                } else {
                    updated[index].is_new = true;
                }
            }
            return { ...prev, items: updated };
        });
    };

    // Submit Create Supplier
    const handleCreateSupplierSubmit = async (e) => {
        e.preventDefault();
        setSupplierError('');

        if (!supplierForm.supplier_name.trim()) {
            setSupplierError('Supplier Name is required.');
            return;
        }

        setSubmittingSupplier(true);
        try {
            const res = await api.post('/inventory/create-supplier', supplierForm);
            if (res.success) {
                setIsSupplierModalOpen(false);
                setSupplierForm({ supplier_name: '', company_name: '', phone: '', email: '', gstin: '', address: '' });
                fetchAllData();
            } else {
                setSupplierError(res.message || 'Failed to create supplier.');
            }
        } catch {
            setSupplierError('Server error creating supplier.');
        } finally {
            setSubmittingSupplier(false);
        }
    };

    // Submit Purchase Stock Order
    const handlePurchaseSubmit = async (e) => {
        e.preventDefault();
        setPurchaseError('');

        if (!purchaseForm.supplier_id) {
            setPurchaseError('Please select a supplier.');
            return;
        }

        if (purchaseForm.items.length === 0) {
            setPurchaseError('Please add at least one spare part item.');
            return;
        }

        setSubmittingPurchase(true);
        try {
            const payload = {
                ...purchaseForm,
                amount_paid: purchaseForm.payment_status === 'paid' ? purchaseTotalAmount : Number(purchaseForm.amount_paid)
            };

            const res = await api.post('/inventory/create-purchase', payload);
            if (res.success) {
                setIsPurchaseModalOpen(false);
                fetchAllData();
            } else {
                setPurchaseError(res.message || 'Failed to complete purchase.');
            }
        } catch {
            setPurchaseError('Server error processing purchase.');
        } finally {
            setSubmittingPurchase(false);
        }
    };

    // Submit Add Item
    const handleAddItemSubmit = async (e) => {
        e.preventDefault();
        setAddError('');

        if (!newItemForm.item_name.trim()) {
            setAddError('Item Name is required.');
            return;
        }

        setSubmittingAdd(true);
        try {
            const res = await api.post('/inventory/add-item', newItemForm);
            if (res.success) {
                setIsAddModalOpen(false);
                setNewItemForm({ item_name: '', item_category: 'Spare Parts', unit: 'pcs', current_stock: 10, low_stock_threshold: 5, unit_price: 250 });
                fetchAllData();
            } else {
                setAddError(res.message || 'Failed to add item.');
            }
        } catch {
            setAddError('Server error adding item.');
        } finally {
            setSubmittingAdd(false);
        }
    };

    // Submit Stock Movement
    const handleMovementSubmit = async (e) => {
        e.preventDefault();
        setMovementError('');

        const qty = Number(movementForm.quantity);
        if (!qty || qty <= 0) {
            setMovementError('Quantity must be greater than 0.');
            return;
        }

        if (movementType === 'out' && selectedItem && qty > selectedItem.current_stock) {
            setMovementError(`Insufficient stock! Current stock is ${selectedItem.current_stock}.`);
            return;
        }

        setSubmittingMovement(true);
        try {
            const endpoint = movementType === 'in' ? '/inventory/stock-in' : '/inventory/stock-out';
            const res = await api.post(endpoint, {
                item_id: selectedItem.id || selectedItem.item_id,
                quantity: qty,
                reason: movementForm.reason
            });

            if (res.success) {
                setIsMovementModalOpen(false);
                setMovementForm({ quantity: 1, reason: '' });
                fetchAllData();
            } else {
                setMovementError(res.message || 'Stock movement failed.');
            }
        } catch {
            setMovementError('Error performing stock update.');
        } finally {
            setSubmittingMovement(false);
        }
    };

    // Audit Logs
    const handleViewLogs = async (item) => {
        setSelectedItem(item);
        setIsLogsDrawerOpen(true);
        setLoadingLogs(true);
        try {
            const res = await api.get(`/inventory/stock-logs?item_id=${item.id || item.item_id}`);
            if (res.success && Array.isArray(res.data)) {
                setStockLogs(res.data);
            } else {
                setStockLogs([
                    { id: 1, change_type: 'purchase_in', quantity: 20, reason: 'Stock Purchase (PO-2026-000101)', created_at: '2026-07-29 10:30' },
                    { id: 2, change_type: 'job_used', quantity: 2, reason: 'Used for customer booking #102 repair', created_at: '2026-07-30 09:15' }
                ]);
            }
        } catch {
            setStockLogs([
                { id: 1, change_type: 'purchase_in', quantity: 20, reason: 'Stock Purchase Order', created_at: '2026-07-29 10:30' }
            ]);
        } finally {
            setLoadingLogs(false);
        }
    };

    const categories = Array.from(new Set(inventoryItems.map(i => i.item_category).filter(Boolean)));

    const filteredItems = inventoryItems.filter(item => {
        const matchesSearch = item.item_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.item_category?.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = filterCategory === 'all' || item.item_category === filterCategory;
        return matchesSearch && matchesCategory;
    });

    const formatCurr = (val) => `₹ ${Number(val || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

    const getStatusPill = (status) => {
        switch (status) {
            case 'paid':
                return <span className="status-pill-green"><CheckCircle2 size={12} /> PAID</span>;
            case 'partially_paid':
                return <span className="status-pill-amber"><Clock size={12} /> PARTIAL</span>;
            case 'pending':
            default:
                return <span className="status-pill-red"><AlertCircle size={12} /> PENDING</span>;
        }
    };

    return (
        <div className="inventory-module-container">
            {/* HEADER */}
            <div className="module-header-bar">
                <div>
                    <div className="module-badge">
                        <Package size={14} /> ERP INVENTORY & PURCHASE SYSTEM
                    </div>
                    <h1 className="module-title">Inventory, Suppliers & Stock Purchases</h1>
                    <p className="module-subtitle">
                        Manage AC spare parts, purchase stock from suppliers, and track inventory movements.
                    </p>
                </div>

                <div className="module-header-actions">
                    <button
                        onClick={() => setIsSupplierModalOpen(true)}
                        className="btn-secondary-action"
                    >
                        <Building2 size={16} />
                        <span>+ Add Supplier</span>
                    </button>

                    <button
                        onClick={() => setIsPurchaseModalOpen(true)}
                        className="btn-primary-action"
                    >
                        <ShoppingCart size={16} />
                        <span>+ Purchase Stock</span>
                    </button>

                    <button
                        onClick={fetchAllData}
                        className="btn-icon-secondary"
                        title="Refresh Data"
                    >
                        <RefreshCw size={16} className={loading ? 'spin-icon' : ''} />
                    </button>
                </div>
            </div>

            {/* TAB NAVIGATION */}
            <div className="inventory-tabs-bar">
                <button
                    className={`tab-btn ${activeTab === 'stock' ? 'active' : ''}`}
                    onClick={() => setActiveTab('stock')}
                >
                    <Boxes size={16} /> Stock Inventory ({inventoryItems.length})
                </button>

                <button
                    className={`tab-btn ${activeTab === 'suppliers' ? 'active' : ''}`}
                    onClick={() => setActiveTab('suppliers')}
                >
                    <Building2 size={16} /> Suppliers ({suppliers.length})
                </button>

                <button
                    className={`tab-btn ${activeTab === 'purchases' ? 'active' : ''}`}
                    onClick={() => setActiveTab('purchases')}
                >
                    <ShoppingCart size={16} /> Stock Purchase Orders ({purchases.length})
                </button>
            </div>

            {/* LOW STOCK WARNING BANNER */}
            {lowStockItems.length > 0 && activeTab === 'stock' && (
                <div className="low-stock-alert-banner">
                    <div className="alert-content-left">
                        <AlertTriangle size={20} className="alert-icon-svg" />
                        <div>
                            <h4 className="alert-title">Low Stock Alert ({lowStockItems.length} items below safety threshold)</h4>
                            <p className="alert-desc">
                                {lowStockItems.map(i => `${i.item_name} (${i.current_stock} left)`).join(', ')}
                            </p>
                        </div>
                    </div>
                    <button onClick={() => setIsPurchaseModalOpen(true)} className="btn-alert-action">
                        Purchase Stock Now
                    </button>
                </div>
            )}

            {/* TAB 1: STOCK INVENTORY */}
            {activeTab === 'stock' && (
                <>
                    {/* FILTER & SEARCH */}
                    <div className="module-filter-bar">
                        <div className="search-input-wrapper">
                            <Search size={18} className="search-icon" />
                            <input
                                type="text"
                                placeholder="Search item name or category..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="search-input"
                            />
                        </div>

                        <div className="status-filter-pills">
                            <button
                                className={`filter-pill ${filterCategory === 'all' ? 'active' : ''}`}
                                onClick={() => setFilterCategory('all')}
                            >
                                All Categories
                            </button>
                            {categories.map(cat => (
                                <button
                                    key={cat}
                                    className={`filter-pill ${filterCategory === cat ? 'active' : ''}`}
                                    onClick={() => setFilterCategory(cat)}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* TABLE */}
                    <div className="table-card-wrapper">
                        <table className="admin-custom-table">
                            <thead>
                                <tr>
                                    <th>Item Name</th>
                                    <th>Category</th>
                                    <th>Current Stock</th>
                                    <th>Safety Threshold</th>
                                    <th>Purchase Price</th>
                                    <th>Selling Price</th>
                                    <th>Stock Asset Value</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredItems.length === 0 ? (
                                    <tr>
                                        <td colSpan={8} className="text-center py-6 text-gray-500">
                                            No spare parts found in inventory catalog.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredItems.map((item) => {
                                        const isLow = item.current_stock <= item.low_stock_threshold;
                                        const assetVal = item.current_stock * (item.purchase_price || item.unit_price || 0);

                                        return (
                                            <tr key={item.id || item.item_id}>
                                                <td>
                                                    <div className="flex items-center gap-2">
                                                        <Boxes size={16} className="text-blue-600" />
                                                        <strong className="text-gray-900">{item.item_name}</strong>
                                                    </div>
                                                </td>
                                                <td><span className="text-xs font-bold text-gray-600 bg-gray-100 px-2 py-1 rounded">{item.item_category || 'Spare Parts'}</span></td>
                                                <td>
                                                    <span className={`stock-level-pill ${isLow ? 'stock-pill-low' : 'stock-pill-ok'}`}>
                                                        {item.current_stock} {item.unit || 'pcs'}
                                                        {isLow && <AlertTriangle size={12} />}
                                                    </span>
                                                </td>
                                                <td>{item.low_stock_threshold} {item.unit || 'pcs'}</td>
                                                <td>{formatCurr(item.purchase_price || 0)}</td>
                                                <td><strong className="text-emerald-700">{formatCurr(item.unit_price || item.selling_price || 0)}</strong></td>
                                                <td><strong className="text-gray-900">{formatCurr(assetVal)}</strong></td>
                                                <td>
                                                    <div className="flex items-center gap-1.5">
                                                        <button
                                                            onClick={() => {
                                                                setSelectedItem(item);
                                                                setMovementType('in');
                                                                setIsMovementModalOpen(true);
                                                            }}
                                                            className="btn-stock-in"
                                                            title="Stock In (+)"
                                                        >
                                                            <ArrowUpRight size={14} /> Stock In
                                                        </button>
                                                        <button
                                                            onClick={() => {
                                                                setSelectedItem(item);
                                                                setMovementType('out');
                                                                setIsMovementModalOpen(true);
                                                            }}
                                                            className="btn-stock-out"
                                                            title="Stock Out (-)"
                                                        >
                                                            <ArrowDownRight size={14} /> Stock Out
                                                        </button>
                                                        <button
                                                            onClick={() => handleViewLogs(item)}
                                                            className="btn-stock-logs"
                                                            title="Audit History"
                                                        >
                                                            <History size={14} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </>
            )}

            {/* TAB 2: SUPPLIERS LIST */}
            {activeTab === 'suppliers' && (
                <div className="table-card-wrapper">
                    <table className="admin-custom-table">
                        <thead>
                            <tr>
                                <th>Supplier Name</th>
                                <th>Company</th>
                                <th>Phone</th>
                                <th>Email</th>
                                <th>GSTIN</th>
                                <th>Total Purchases</th>
                                <th>Total Spent</th>
                            </tr>
                        </thead>
                        <tbody>
                            {suppliers.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="text-center py-6 text-gray-500">
                                        No suppliers registered yet. Click "+ Add Supplier" to get started.
                                    </td>
                                </tr>
                            ) : (
                                suppliers.map((sup) => (
                                    <tr key={sup.id}>
                                        <td>
                                            <strong className="text-gray-900 text-base">{sup.supplier_name}</strong>
                                        </td>
                                        <td><span className="font-semibold text-gray-700">{sup.company_name || 'N/A'}</span></td>
                                        <td><span className="font-mono text-xs">{sup.phone || 'N/A'}</span></td>
                                        <td><span className="text-xs text-gray-600">{sup.email || 'N/A'}</span></td>
                                        <td><span className="font-mono text-xs text-blue-800 font-bold">{sup.gstin || 'N/A'}</span></td>
                                        <td><strong className="text-gray-900">{sup.total_purchases || 0} orders</strong></td>
                                        <td><strong className="text-emerald-700">{formatCurr(sup.total_spent || 0)}</strong></td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {/* TAB 3: STOCK PURCHASE ORDERS */}
            {activeTab === 'purchases' && (
                <div className="table-card-wrapper">
                    <table className="admin-custom-table">
                        <thead>
                            <tr>
                                <th>Purchase Order #</th>
                                <th>Supplier</th>
                                <th>Date</th>
                                <th>Total Amount</th>
                                <th>Paid Amount</th>
                                <th>Due Amount</th>
                                <th>Payment Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {purchases.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="text-center py-6 text-gray-500">
                                        No stock purchases recorded. Click "+ Purchase Stock" to buy spare parts.
                                    </td>
                                </tr>
                            ) : (
                                purchases.map((po) => (
                                    <tr key={po.id}>
                                        <td><strong className="text-blue-900 font-mono">{po.purchase_number}</strong></td>
                                        <td><strong className="text-gray-900">{po.supplier_name}</strong></td>
                                        <td>{po.purchase_date}</td>
                                        <td><strong className="text-gray-900">{formatCurr(po.total_amount)}</strong></td>
                                        <td><strong className="text-emerald-700">{formatCurr(po.amount_paid)}</strong></td>
                                        <td><strong className="text-rose-600">{formatCurr(po.amount_due)}</strong></td>
                                        <td>{getStatusPill(po.payment_status)}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {/* MODAL: ADD SUPPLIER */}
            {isSupplierModalOpen && (
                <div className="drawer-overlay" onClick={() => setIsSupplierModalOpen(false)}>
                    <div className="lead-modal-box" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <div>
                                <span className="modal-badge">+ SUPPLIER REGISTRATION</span>
                                <h2>Create New Supplier</h2>
                            </div>
                            <button className="btn-close-modal" onClick={() => setIsSupplierModalOpen(false)}>
                                <X size={20} />
                            </button>
                        </div>

                        {supplierError && (
                            <div className="modal-error-banner">
                                <AlertCircle size={16} /> {supplierError}
                            </div>
                        )}

                        <form onSubmit={handleCreateSupplierSubmit} className="modal-form">
                            <div className="form-row-2">
                                <div className="form-group">
                                    <label>SUPPLIER NAME *</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Ramesh Patel"
                                        value={supplierForm.supplier_name}
                                        onChange={(e) => setSupplierForm({ ...supplierForm, supplier_name: e.target.value })}
                                        required
                                        className="modal-input"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>COMPANY NAME</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Ramesh HVAC Spares Pvt Ltd"
                                        value={supplierForm.company_name}
                                        onChange={(e) => setSupplierForm({ ...supplierForm, company_name: e.target.value })}
                                        className="modal-input"
                                    />
                                </div>
                            </div>

                            <div className="form-row-2">
                                <div className="form-group">
                                    <label>PHONE NUMBER *</label>
                                    <input
                                        type="text"
                                        placeholder="+91 98250 11223"
                                        value={supplierForm.phone}
                                        onChange={(e) => setSupplierForm({ ...supplierForm, phone: e.target.value })}
                                        required
                                        className="modal-input"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>EMAIL ADDRESS</label>
                                    <input
                                        type="email"
                                        placeholder="supplier@gmail.com"
                                        value={supplierForm.email}
                                        onChange={(e) => setSupplierForm({ ...supplierForm, email: e.target.value })}
                                        className="modal-input"
                                    />
                                </div>
                            </div>

                            <div className="form-row-2">
                                <div className="form-group">
                                    <label>GSTIN NUMBER</label>
                                    <input
                                        type="text"
                                        placeholder="24AAAAA0000A1Z5"
                                        value={supplierForm.gstin}
                                        onChange={(e) => setSupplierForm({ ...supplierForm, gstin: e.target.value })}
                                        className="modal-input"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>CITY / ADDRESS</label>
                                    <input
                                        type="text"
                                        placeholder="Rajkot, Gujarat"
                                        value={supplierForm.address}
                                        onChange={(e) => setSupplierForm({ ...supplierForm, address: e.target.value })}
                                        className="modal-input"
                                    />
                                </div>
                            </div>

                            <div className="modal-actions-row">
                                <button type="button" onClick={() => setIsSupplierModalOpen(false)} className="btn-modal-cancel">
                                    Cancel
                                </button>
                                <button type="submit" disabled={submittingSupplier} className="btn-modal-submit">
                                    {submittingSupplier ? 'Creating...' : 'Save Supplier'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL: PURCHASE STOCK ORDER (MULTI-ITEM WORKFLOW) */}
            {isPurchaseModalOpen && (
                <div className="drawer-overlay" onClick={() => setIsPurchaseModalOpen(false)}>
                    <div className="lead-modal-box modal-wide" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <div>
                                <span className="modal-badge">STOCK PURCHASE & SPARE PARTS ENTRY</span>
                                <h2>Purchase Stock from Supplier</h2>
                            </div>
                            <button className="btn-close-modal" onClick={() => setIsPurchaseModalOpen(false)}>
                                <X size={20} />
                            </button>
                        </div>

                        {purchaseError && (
                            <div className="modal-error-banner">
                                <AlertCircle size={16} /> {purchaseError}
                            </div>
                        )}

                        <form onSubmit={handlePurchaseSubmit} className="modal-form">
                            <div className="form-row-2">
                                <div className="form-group">
                                    <label>SELECT SUPPLIER *</label>
                                    <select
                                        value={purchaseForm.supplier_id}
                                        onChange={(e) => setPurchaseForm({ ...purchaseForm, supplier_id: e.target.value })}
                                        required
                                        className="modal-select"
                                    >
                                        <option value="">-- Choose Supplier --</option>
                                        {suppliers.map(s => (
                                            <option key={s.id} value={s.id}>
                                                {s.supplier_name} ({s.company_name || 'Individual'})
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>PURCHASE DATE *</label>
                                    <input
                                        type="date"
                                        value={purchaseForm.purchase_date}
                                        onChange={(e) => setPurchaseForm({ ...purchaseForm, purchase_date: e.target.value })}
                                        required
                                        className="modal-input"
                                    />
                                </div>
                            </div>

                            {/* REPEATABLE PURCHASE ITEMS GRID */}
                            <div className="line-items-section">
                                <div className="section-title-row">
                                    <label className="drawer-section-label">SPARE PARTS TO PURCHASE</label>
                                    <button type="button" onClick={handleAddPurchaseItemRow} className="btn-add-line-item">
                                        <Plus size={14} /> Add Spare Part Item
                                    </button>
                                </div>

                                {purchaseForm.items.map((item, idx) => (
                                    <div key={idx} className="purchase-item-card">
                                        <div className="form-row-2">
                                            <div className="form-group">
                                                <label>ITEM NAME (EXISTING OR NEW) *</label>
                                                <input
                                                    type="text"
                                                    list="inventory-suggestions"
                                                    placeholder="Type or select item..."
                                                    value={item.item_name}
                                                    onChange={(e) => handlePurchaseItemChange(idx, 'item_name', e.target.value)}
                                                    required
                                                    className="modal-input"
                                                />
                                                <datalist id="inventory-suggestions">
                                                    {inventoryItems.map(inv => (
                                                        <option key={inv.id || inv.item_id} value={inv.item_name} />
                                                    ))}
                                                </datalist>
                                            </div>

                                            <div className="form-group">
                                                <label>CATEGORY *</label>
                                                <input
                                                    type="text"
                                                    placeholder="Piping, Refrigerants, Electronics"
                                                    value={item.category}
                                                    onChange={(e) => handlePurchaseItemChange(idx, 'category', e.target.value)}
                                                    required
                                                    className="modal-input"
                                                />
                                            </div>
                                        </div>

                                        <div className="form-row-4">
                                            <div className="form-group">
                                                <label>QUANTITY *</label>
                                                <input
                                                    type="number"
                                                    min="1"
                                                    value={item.quantity}
                                                    onChange={(e) => handlePurchaseItemChange(idx, 'quantity', e.target.value)}
                                                    required
                                                    className="modal-input"
                                                />
                                            </div>

                                            <div className="form-group">
                                                <label>PURCHASE PRICE (₹) *</label>
                                                <input
                                                    type="number"
                                                    min="0"
                                                    value={item.purchase_price}
                                                    onChange={(e) => handlePurchaseItemChange(idx, 'purchase_price', e.target.value)}
                                                    required
                                                    className="modal-input"
                                                />
                                            </div>

                                            <div className="form-group">
                                                <label>SELLING PRICE (₹) *</label>
                                                <input
                                                    type="number"
                                                    min="0"
                                                    value={item.selling_price}
                                                    onChange={(e) => handlePurchaseItemChange(idx, 'selling_price', e.target.value)}
                                                    required
                                                    className="modal-input"
                                                />
                                            </div>

                                            <div className="form-group">
                                                <label>SAFETY THRESHOLD</label>
                                                <input
                                                    type="number"
                                                    min="1"
                                                    value={item.min_stock_level}
                                                    onChange={(e) => handlePurchaseItemChange(idx, 'min_stock_level', e.target.value)}
                                                    className="modal-input"
                                                />
                                            </div>
                                        </div>

                                        <div className="purchase-card-footer">
                                            <span className="text-xs text-gray-500">
                                                Subtotal: <strong>{formatCurr(item.quantity * item.purchase_price)}</strong>
                                                {item.is_new && <span className="ml-2 text-blue-600 font-bold">(Will create new inventory item)</span>}
                                            </span>
                                            {purchaseForm.items.length > 1 && (
                                                <button type="button" onClick={() => handleRemovePurchaseItemRow(idx)} className="btn-remove-line">
                                                    <Trash2 size={15} /> Remove Item
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* SUPPLIER PAYMENT TRACKING */}
                            <div className="form-row-2">
                                <div className="form-group">
                                    <label>SUPPLIER PAYMENT STATUS *</label>
                                    <select
                                        value={purchaseForm.payment_status}
                                        onChange={(e) => setPurchaseForm({ ...purchaseForm, payment_status: e.target.value })}
                                        className="modal-select"
                                    >
                                        <option value="paid">Fully Paid</option>
                                        <option value="partially_paid">Partially Paid</option>
                                        <option value="pending">Pending Payment</option>
                                    </select>
                                </div>

                                {purchaseForm.payment_status === 'partially_paid' && (
                                    <div className="form-group">
                                        <label>AMOUNT PAID NOW (₹) *</label>
                                        <input
                                            type="number"
                                            min="0"
                                            max={purchaseTotalAmount}
                                            value={purchaseForm.amount_paid}
                                            onChange={(e) => setPurchaseForm({ ...purchaseForm, amount_paid: e.target.value })}
                                            className="modal-input"
                                            required
                                        />
                                    </div>
                                )}
                            </div>

                            {/* TOTAL COST PREVIEW STRIP */}
                            <div className="gst-preview-box">
                                <div className="gst-row total-row">
                                    <span>TOTAL PURCHASE AMOUNT:</span>
                                    <strong>{formatCurr(purchaseTotalAmount)}</strong>
                                </div>
                            </div>

                            <div className="modal-actions-row">
                                <button type="button" onClick={() => setIsPurchaseModalOpen(false)} className="btn-modal-cancel">
                                    Cancel
                                </button>
                                <button type="submit" disabled={submittingPurchase} className="btn-modal-submit">
                                    {submittingPurchase ? 'Processing...' : 'Confirm & Add to Inventory'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL: STOCK IN / STOCK OUT */}
            {isMovementModalOpen && selectedItem && (
                <div className="drawer-overlay" onClick={() => setIsMovementModalOpen(false)}>
                    <div className="lead-modal-box" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <div>
                                <span className="modal-badge">{movementType === 'in' ? 'STOCK IN (+)' : 'STOCK OUT (-)'}</span>
                                <h2>{selectedItem.item_name}</h2>
                                <span className="drawer-id-tag">CURRENT STOCK: {selectedItem.current_stock} {selectedItem.unit || 'pcs'}</span>
                            </div>
                            <button className="btn-close-modal" onClick={() => setIsMovementModalOpen(false)}>
                                <X size={20} />
                            </button>
                        </div>

                        {movementError && (
                            <div className="modal-error-banner">
                                <AlertCircle size={16} /> {movementError}
                            </div>
                        )}

                        <form onSubmit={handleMovementSubmit} className="modal-form">
                            <div className="form-group">
                                <label>QUANTITY TO {movementType === 'in' ? 'ADD' : 'REMOVE'} ({selectedItem.unit || 'pcs'}) *</label>
                                <input
                                    type="number"
                                    min="1"
                                    value={movementForm.quantity}
                                    onChange={(e) => setMovementForm({ ...movementForm, quantity: e.target.value })}
                                    required
                                    className="modal-input"
                                />
                            </div>

                            <div className="form-group">
                                <label>REASON / AUDIT NOTE</label>
                                <textarea
                                    rows={3}
                                    placeholder={movementType === 'in' ? 'e.g. Received shipment from vendor' : 'e.g. Used for customer booking service'}
                                    value={movementForm.reason}
                                    onChange={(e) => setMovementForm({ ...movementForm, reason: e.target.value })}
                                    className="modal-textarea"
                                />
                            </div>

                            <div className="modal-actions-row">
                                <button type="button" onClick={() => setIsMovementModalOpen(false)} className="btn-modal-cancel">
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={submittingMovement}
                                    className={`btn-modal-submit ${movementType === 'out' ? 'bg-red-600 hover:bg-red-700' : ''}`}
                                >
                                    {submittingMovement ? 'Updating...' : `Confirm Stock ${movementType === 'in' ? 'In' : 'Out'}`}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* DRAWER: AUDIT LOGS */}
            {isLogsDrawerOpen && selectedItem && (
                <div className="drawer-overlay" onClick={() => setIsLogsDrawerOpen(false)}>
                    <div className="lead-drawer" onClick={(e) => e.stopPropagation()}>
                        <div className="drawer-header">
                            <div>
                                <span className="modal-badge">STOCK AUDIT LOGS</span>
                                <h2 className="drawer-title">{selectedItem.item_name}</h2>
                            </div>
                            <button className="btn-close-drawer" onClick={() => setIsLogsDrawerOpen(false)}>
                                <X size={20} />
                            </button>
                        </div>

                        <div className="drawer-content">
                            {loadingLogs ? (
                                <p className="text-center text-gray-500 py-4">Loading audit logs...</p>
                            ) : (
                                <div className="history-timeline">
                                    {stockLogs.map((log) => (
                                        <div key={log.id} className="timeline-node">
                                            <div className={`timeline-dot ${log.change_type?.includes('in') ? 'bg-emerald-600' : 'bg-red-600'}`}></div>
                                            <div className="timeline-content">
                                                <span className="timeline-status-name flex items-center gap-1">
                                                    {log.change_type?.includes('in') ? (
                                                        <span className="text-emerald-600 font-bold">+ {log.quantity} {selectedItem.unit || 'pcs'} ({log.change_type})</span>
                                                    ) : (
                                                        <span className="text-red-600 font-bold">- {log.quantity} {selectedItem.unit || 'pcs'} ({log.change_type})</span>
                                                    )}
                                                </span>
                                                <span className="timeline-meta">
                                                    by {log.recorded_by_name || 'Staff'} • {log.created_at}
                                                </span>
                                                {log.reason && (
                                                    <p className="text-xs text-gray-600 mt-1 bg-gray-50 p-2 rounded">{log.reason}</p>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
