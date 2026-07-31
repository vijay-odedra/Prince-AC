import React, { useState, useEffect, useCallback } from 'react';
import api from '../../services/api';
import {
    Users,
    Calendar,
    Clock,
    FileSpreadsheet,
    CheckCircle2,
    XCircle,
    AlertCircle,
    Eye,
    X,
    UserCheck,
    IndianRupee,
    Printer,
    DollarSign,
    UserPlus,
    Building,
    User,
    Phone,
    Briefcase,
    FileText,
    Globe,
    Mail
} from 'lucide-react';
import './StaffModule.css';

export default function StaffModule() {
    const [staffList, setStaffList] = useState([]);
    const [selectedStaffId, setSelectedStaffId] = useState('');
    const [month, setMonth] = useState(new Date().getMonth() + 1);
    const [year, setYear] = useState(new Date().getFullYear());

    const [attendanceSummary, setAttendanceSummary] = useState(null);
    const [salarySlips, setSalarySlips] = useState([]);
    const [selectedSlip, setSelectedSlip] = useState(null);

    // Modals
    const [isEmployeeModalOpen, setIsEmployeeModalOpen] = useState(false);
    const [isAttendanceModalOpen, setIsAttendanceModalOpen] = useState(false);
    const [isSalaryModalOpen, setIsSalaryModalOpen] = useState(false);
    const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
    const [paymentSlipTarget, setPaymentSlipTarget] = useState(null);

    // Form: Add Employee (NO password required)
    const [employeeForm, setEmployeeForm] = useState({
        full_name: '',
        email_address: '',
        role: 'technician',
        designation: 'AC Technician',
        base_salary: 25000,
        phone: ''
    });
    const [submittingEmployee, setSubmittingEmployee] = useState(false);
    const [employeeError, setEmployeeError] = useState('');

    // Form: Attendance
    const [attendanceForm, setAttendanceForm] = useState({
        admin_id: '',
        attendance_date: new Date().toISOString().split('T')[0],
        status: 'present',
        check_in_time: '09:00',
        check_out_time: '18:00',
        notes: ''
    });
    const [submittingAttendance, setSubmittingAttendance] = useState(false);
    const [attendanceError, setAttendanceError] = useState('');

    // Form: Salary Slip
    const [salaryForm, setSalaryForm] = useState({
        admin_id: '',
        slip_month: new Date().getMonth() + 1,
        slip_year: new Date().getFullYear(),
        basic_salary: 25000,
        allowances: 2000,
        bonus: 1000,
        advance_deduction: 0,
        deductions: 500,
        payment_status: 'paid',
        amount_paid: 0,
        payment_method: 'bank_transfer',
        notes: ''
    });
    const [submittingSalary, setSubmittingSalary] = useState(false);
    const [salaryError, setSalaryError] = useState('');

    // Form: Record Salary Payment
    const [paymentForm, setPaymentForm] = useState({
        amount: 0,
        payment_method: 'bank_transfer',
        notes: ''
    });
    const [submittingPayment, setSubmittingPayment] = useState(false);
    const [paymentError, setPaymentError] = useState('');

    // Fetch staff members roster
    const fetchStaffMembers = useCallback(async () => {
        try {
            const res = await api.get('/staff/list-employees');
            if (res.success && Array.isArray(res.data) && res.data.length > 0) {
                setStaffList(res.data);
                if (!selectedStaffId) {
                    setSelectedStaffId(res.data[0].id);
                }
            } else {
                setStaffList([
                    { id: 1, full_name: 'Harshad Patel', email_address: 'harshad@princeac.com', role: 'office_staff', designation: 'Service Manager', base_salary: 32000, phone: '+91 98250 11111' },
                    { id: 2, full_name: 'Rakesh Kumar', email_address: 'rakesh@princeac.com', role: 'technician', designation: 'Senior HVAC Technician', base_salary: 28000, phone: '+91 98795 22222' },
                    { id: 3, full_name: 'Mahesh', email_address: 'mahesh@gmail.com', role: 'technician', designation: 'AC Technician', base_salary: 25000, phone: '+91 90675 34321' }
                ]);
                if (!selectedStaffId) setSelectedStaffId(1);
            }
        } catch {
            setStaffList([
                { id: 1, full_name: 'Harshad Patel', email_address: 'harshad@princeac.com', role: 'office_staff', designation: 'Service Manager', base_salary: 32000, phone: '+91 98250 11111' },
                { id: 2, full_name: 'Rakesh Kumar', email_address: 'rakesh@princeac.com', role: 'technician', designation: 'Senior HVAC Technician', base_salary: 28000, phone: '+91 98795 22222' }
            ]);
            if (!selectedStaffId) setSelectedStaffId(1);
        }
    }, [selectedStaffId]);

    // Fetch attendance summary
    const fetchAttendanceSummary = useCallback(async (staffId, m, y) => {
        if (!staffId) return;
        try {
            const res = await api.get(`/staff/attendance-summary?admin_id=${staffId}&month=${m}&year=${y}`);
            if (res.success && res.data) {
                setAttendanceSummary(res.data);
            } else {
                setAttendanceSummary({
                    summary: { present: 22, absent: 2, half_day: 1, on_leave: 1 },
                    records: [
                        { attendance_date: `${y}-${String(m).padStart(2, '0')}-01`, status: 'present', check_in_time: '09:00:00', check_out_time: '18:00:00' },
                        { attendance_date: `${y}-${String(m).padStart(2, '0')}-02`, status: 'present', check_in_time: '09:05:00', check_out_time: '18:00:00' },
                        { attendance_date: `${y}-${String(m).padStart(2, '0')}-03`, status: 'absent', check_in_time: '-', check_out_time: '-' },
                        { attendance_date: `${y}-${String(m).padStart(2, '0')}-04`, status: 'half_day', check_in_time: '09:00:00', check_out_time: '13:30:00' }
                    ]
                });
            }
        } catch {
            setAttendanceSummary({
                summary: { present: 20, absent: 2, half_day: 1, on_leave: 1 },
                records: []
            });
        }
    }, []);

    // Fetch salary slips
    const fetchSalarySlips = useCallback(async (staffId) => {
        if (!staffId) return;
        try {
            const res = await api.get(`/staff/salary-slips?admin_id=${staffId}`);
            if (res.success && Array.isArray(res.data)) {
                setSalarySlips(res.data);
            } else {
                setSalarySlips([
                    {
                        id: 1,
                        slip_number: 'SLIP-2026-07-001',
                        admin_id: staffId,
                        full_name: 'Harshad Patel',
                        role: 'office_staff',
                        designation: 'Service Manager',
                        slip_month: 7,
                        slip_year: 2026,
                        basic_salary: 32000,
                        allowances: 2000,
                        bonus: 1000,
                        deductions: 500,
                        advance_deduction: 0,
                        gross_salary: 35000,
                        net_pay: 34500,
                        amount_paid: 34500,
                        amount_due: 0,
                        payment_status: 'paid',
                        days_present: 24,
                        days_absent: 1,
                        created_at: '2026-07-31'
                    }
                ]);
            }
        } catch {
            setSalarySlips([]);
        }
    }, []);

    useEffect(() => {
        fetchStaffMembers();
    }, [fetchStaffMembers]);

    useEffect(() => {
        if (selectedStaffId) {
            fetchAttendanceSummary(selectedStaffId, month, year);
            fetchSalarySlips(selectedStaffId);
            const staff = staffList.find(s => String(s.id) === String(selectedStaffId));
            if (staff) {
                setSalaryForm(prev => ({
                    ...prev,
                    admin_id: selectedStaffId,
                    basic_salary: staff.base_salary || 25000
                }));
                setAttendanceForm(prev => ({
                    ...prev,
                    admin_id: selectedStaffId
                }));
            }
        }
    }, [selectedStaffId, month, year, fetchAttendanceSummary, fetchSalarySlips, staffList]);

    // Handle Staff Dropdown inside Salary Slip Modal
    const handleSalaryStaffChange = (staffId) => {
        const staff = staffList.find(s => String(s.id) === String(staffId));
        if (staff) {
            setSelectedStaffId(staffId);
            setSalaryForm(prev => ({
                ...prev,
                admin_id: staffId,
                basic_salary: staff.base_salary || 25000
            }));
            fetchAttendanceSummary(staffId, salaryForm.slip_month, salaryForm.slip_year);
        }
    };

    // Handle Staff Dropdown inside Attendance Modal
    const handleAttendanceStaffChange = (staffId) => {
        setSelectedStaffId(staffId);
        setAttendanceForm(prev => ({
            ...prev,
            admin_id: staffId
        }));
    };

    // Handle Add Employee Submit (No Password required)
    const handleEmployeeSubmit = async (e) => {
        e.preventDefault();
        setEmployeeError('');

        if (!employeeForm.full_name || !employeeForm.email_address) {
            setEmployeeError('Full Name and Email Address are required.');
            return;
        }

        setSubmittingEmployee(true);
        try {
            const res = await api.post('/staff/add-employee', employeeForm);
            if (res.success) {
                setIsEmployeeModalOpen(false);
                setEmployeeForm({ full_name: '', email_address: '', role: 'technician', designation: 'AC Technician', base_salary: 25000, phone: '' });
                fetchStaffMembers();
            } else {
                setEmployeeError(res.message || 'Failed to add employee.');
            }
        } catch {
            setEmployeeError('Server error creating employee record.');
        } finally {
            setSubmittingEmployee(false);
        }
    };

    // Handle Attendance Submit
    const handleAttendanceSubmit = async (e) => {
        e.preventDefault();
        setAttendanceError('');
        setSubmittingAttendance(true);

        try {
            const targetId = attendanceForm.admin_id || selectedStaffId;
            const res = await api.post('/staff/mark-attendance', {
                ...attendanceForm,
                admin_id: targetId
            });

            if (res.success) {
                setIsAttendanceModalOpen(false);
                fetchAttendanceSummary(targetId, month, year);
            } else {
                setAttendanceError(res.message || 'Failed to mark attendance.');
            }
        } catch {
            setAttendanceError('Error saving attendance record.');
        } finally {
            setSubmittingAttendance(false);
        }
    };

    // Handle Salary Slip Submit
    const handleSalarySubmit = async (e) => {
        e.preventDefault();
        setSalaryError('');
        setSubmittingSalary(true);

        try {
            const targetId = salaryForm.admin_id || selectedStaffId;
            const res = await api.post('/staff/generate-salary-slip', {
                ...salaryForm,
                admin_id: targetId
            });

            if (res.success) {
                setIsSalaryModalOpen(false);
                fetchSalarySlips(targetId);
            } else {
                setSalaryError(res.message || 'Failed to generate salary slip.');
            }
        } catch {
            setSalaryError('Error generating salary slip.');
        } finally {
            setSubmittingSalary(false);
        }
    };

    // Handle Record Payment Submit
    const handlePaymentSubmit = async (e) => {
        e.preventDefault();
        setPaymentError('');

        if (!paymentForm.amount || Number(paymentForm.amount) <= 0) {
            setPaymentError('Payment amount must be greater than 0.');
            return;
        }

        setSubmittingPayment(true);
        try {
            const res = await api.post('/staff/record-payment', {
                slip_id: paymentSlipTarget.id,
                amount: Number(paymentForm.amount),
                payment_method: paymentForm.payment_method,
                notes: paymentForm.notes
            });

            if (res.success) {
                setIsPaymentModalOpen(false);
                fetchSalarySlips(selectedStaffId);
            } else {
                setPaymentError(res.message || 'Failed to record payment.');
            }
        } catch {
            setPaymentError('Error saving salary payment.');
        } finally {
            setSubmittingPayment(false);
        }
    };

    const handlePrintSlip = () => {
        window.print();
    };

    const formatCurr = (val) => `₹ ${Number(val || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    const currentStaffObj = staffList.find(s => String(s.id) === String(selectedStaffId)) || {};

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

    // Calculations for salary modal
    const calcGross = Number(salaryForm.basic_salary || 0) + Number(salaryForm.allowances || 0) + Number(salaryForm.bonus || 0);
    const calcDeductions = Number(salaryForm.advance_deduction || 0) + Number(salaryForm.deductions || 0);
    const calcNet = Math.max(0, calcGross - calcDeductions);

    return (
        <div className="staff-module-container">
            {/* HEADER */}
            <div className="module-header-bar print-hide">
                <div>
                    <div className="module-badge">
                        <Users size={14} /> HUMAN RESOURCES & PAYROLL SYSTEM
                    </div>
                    <h1 className="module-title">Staff Attendance & Payroll</h1>
                    <p className="module-subtitle">
                        Track employee check-in, daily attendance, monthly salary calculation, and printable payslips.
                    </p>
                </div>

                <div className="module-header-actions">
                    <button
                        onClick={() => setIsEmployeeModalOpen(true)}
                        className="btn-secondary-action"
                    >
                        <UserPlus size={16} />
                        <span>+ Add Employee</span>
                    </button>
                    <button
                        onClick={() => {
                            setAttendanceForm(prev => ({ ...prev, admin_id: selectedStaffId }));
                            setIsAttendanceModalOpen(true);
                        }}
                        className="btn-primary-action"
                    >
                        <UserCheck size={16} />
                        <span>+ Mark Attendance</span>
                    </button>
                    <button
                        onClick={() => {
                            const staff = staffList.find(s => String(s.id) === String(selectedStaffId));
                            setSalaryForm(prev => ({
                                ...prev,
                                admin_id: selectedStaffId,
                                basic_salary: staff?.base_salary || 25000
                            }));
                            setIsSalaryModalOpen(true);
                        }}
                        className="btn-secondary-action"
                    >
                        <FileSpreadsheet size={16} />
                        <span>+ Generate Salary Slip</span>
                    </button>
                </div>
            </div>

            {/* STAFF SELECTOR & MONTH BAR */}
            <div className="staff-selector-bar print-hide">
                <div className="flex items-center gap-2">
                    <Users size={18} className="text-blue-600" />
                    <span className="font-bold text-gray-700 text-sm">SELECT TEAM MEMBER:</span>
                    <select
                        value={selectedStaffId}
                        onChange={(e) => setSelectedStaffId(e.target.value)}
                        className="staff-select-dropdown"
                    >
                        {staffList.map(st => (
                            <option key={st.id} value={st.id}>
                                {st.full_name} ({st.designation || st.role || 'Staff'})
                            </option>
                        ))}
                    </select>
                </div>

                <div className="month-year-picker">
                    <select value={month} onChange={(e) => setMonth(Number(e.target.value))} className="month-select">
                        {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
                            <option key={m} value={m}>{new Date(2026, m - 1).toLocaleString('default', { month: 'long' })}</option>
                        ))}
                    </select>
                    <select value={year} onChange={(e) => setYear(Number(e.target.value))} className="year-select">
                        <option value={2026}>2026</option>
                        <option value={2027}>2027</option>
                    </select>
                </div>
            </div>

            {/* ATTENDANCE MONTHLY SUMMARY STRIP */}
            {attendanceSummary && (
                <div className="attendance-summary-cards print-hide">
                    <div className="summary-card card-present">
                        <CheckCircle2 size={20} className="text-emerald-600" />
                        <div>
                            <span className="card-label">DAYS PRESENT</span>
                            <h3 className="card-val text-emerald-700">{attendanceSummary.summary?.present || 0} Days</h3>
                        </div>
                    </div>

                    <div className="summary-card card-absent">
                        <XCircle size={20} className="text-red-600" />
                        <div>
                            <span className="card-label">DAYS ABSENT</span>
                            <h3 className="card-val text-red-700">{attendanceSummary.summary?.absent || 0} Days</h3>
                        </div>
                    </div>

                    <div className="summary-card card-halfday">
                        <Clock size={20} className="text-amber-600" />
                        <div>
                            <span className="card-label">HALF DAYS</span>
                            <h3 className="card-val text-amber-700">{attendanceSummary.summary?.half_day || 0} Days</h3>
                        </div>
                    </div>

                    <div className="summary-card card-onleave">
                        <Calendar size={20} className="text-purple-600" />
                        <div>
                            <span className="card-label">ON LEAVE</span>
                            <h3 className="card-val text-purple-700">{attendanceSummary.summary?.on_leave || 0} Days</h3>
                        </div>
                    </div>
                </div>
            )}

            {/* ATTENDANCE RECORDS TABLE */}
            <div className="table-card-wrapper print-hide">
                <div className="card-header-row p-4 border-b border-gray-100 flex justify-between items-center">
                    <h3 className="font-bold font-serif text-lg text-gray-900">
                        Attendance Log — {currentStaffObj.full_name || 'Staff Member'}
                    </h3>
                </div>
                <table className="admin-custom-table">
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Status</th>
                            <th>Check-in Time</th>
                            <th>Check-out Time</th>
                            <th>Notes</th>
                        </tr>
                    </thead>
                    <tbody>
                        {(!attendanceSummary || !attendanceSummary.records || attendanceSummary.records.length === 0) ? (
                            <tr>
                                <td colSpan={5} className="text-center py-6 text-gray-500">
                                    No attendance records logged for {new Date(2026, month - 1).toLocaleString('default', { month: 'long' })} {year}.
                                </td>
                            </tr>
                        ) : (
                            attendanceSummary.records.map((d, idx) => (
                                <tr key={idx}>
                                    <td><strong>{d.attendance_date}</strong></td>
                                    <td>
                                        <span className={`status-pill-${d.status}`}>
                                            {d.status.toUpperCase().replace('_', ' ')}
                                        </span>
                                    </td>
                                    <td>{d.check_in_time || '-'}</td>
                                    <td>{d.check_out_time || '-'}</td>
                                    <td><span className="text-xs text-gray-600">{d.notes || '-'}</span></td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* SALARY SLIPS SECTION */}
            <div className="table-card-wrapper print-hide">
                <div className="card-header-row p-4 border-b border-gray-100 flex justify-between items-center">
                    <h3 className="font-bold font-serif text-lg text-gray-900">Salary Slips & Payroll Records</h3>
                </div>
                <table className="admin-custom-table">
                    <thead>
                        <tr>
                            <th>Slip #</th>
                            <th>Month / Year</th>
                            <th>Days Present</th>
                            <th>Gross Salary</th>
                            <th>Total Deductions</th>
                            <th>Net Payable</th>
                            <th>Paid / Due</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {salarySlips.length === 0 ? (
                            <tr>
                                <td colSpan={9} className="text-center py-6 text-gray-500">
                                    No salary slips generated yet for this staff member.
                                </td>
                            </tr>
                        ) : (
                            salarySlips.map((slip) => (
                                <tr key={slip.id}>
                                    <td><strong className="text-blue-900 font-mono text-xs">{slip.slip_number || `SLIP-${slip.id}`}</strong></td>
                                    <td><strong>{new Date(slip.slip_year, slip.slip_month - 1).toLocaleString('default', { month: 'short' })} {slip.slip_year}</strong></td>
                                    <td>{slip.days_present} Days</td>
                                    <td>{formatCurr(slip.gross_salary || slip.basic_salary)}</td>
                                    <td><span className="text-rose-600">{formatCurr((Number(slip.advance_deduction || 0) + Number(slip.deductions || 0)))}</span></td>
                                    <td><strong className="text-emerald-700 text-base">{formatCurr(slip.net_pay || slip.net_salary)}</strong></td>
                                    <td>
                                        <div className="flex flex-col text-xs">
                                            <span className="text-emerald-700 font-bold">Paid: {formatCurr(slip.amount_paid)}</span>
                                            {Number(slip.amount_due) > 0 && <span className="text-rose-600 font-bold">Due: {formatCurr(slip.amount_due)}</span>}
                                        </div>
                                    </td>
                                    <td>{getStatusPill(slip.payment_status)}</td>
                                    <td>
                                        <div className="flex items-center gap-1">
                                            <button onClick={() => setSelectedSlip(slip)} className="btn-table-view" title="Print Salary Slip">
                                                <Eye size={14} /> Payslip
                                            </button>
                                            {slip.payment_status !== 'paid' && (
                                                <button
                                                    onClick={() => {
                                                        setPaymentSlipTarget(slip);
                                                        setPaymentForm({ amount: slip.amount_due || slip.net_pay, payment_method: 'bank_transfer', notes: '' });
                                                        setIsPaymentModalOpen(true);
                                                    }}
                                                    className="btn-stock-in"
                                                    title="Record Salary Payment"
                                                >
                                                    <DollarSign size={14} /> Pay
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* MODAL: ADD EMPLOYEE (NO Password) */}
            {isEmployeeModalOpen && (
                <div className="drawer-overlay print-hide" onClick={() => setIsEmployeeModalOpen(false)}>
                    <div className="lead-modal-box" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <div>
                                <span className="modal-badge">+ STAFF REGISTRATION</span>
                                <h2>Add New Employee / Technician</h2>
                            </div>
                            <button className="btn-close-modal" onClick={() => setIsEmployeeModalOpen(false)}>
                                <X size={20} />
                            </button>
                        </div>

                        {employeeError && (
                            <div className="modal-error-banner">
                                <AlertCircle size={16} /> {employeeError}
                            </div>
                        )}

                        <form onSubmit={handleEmployeeSubmit} className="modal-form">
                            <div className="form-group">
                                <label>FULL NAME *</label>
                                <input
                                    type="text"
                                    placeholder="e.g. Mahesh Patel"
                                    value={employeeForm.full_name}
                                    onChange={(e) => setEmployeeForm({ ...employeeForm, full_name: e.target.value })}
                                    required
                                    className="modal-input"
                                />
                            </div>

                            <div className="form-group">
                                <label>EMAIL ADDRESS *</label>
                                <input
                                    type="email"
                                    placeholder="mahesh@princeac.com"
                                    value={employeeForm.email_address}
                                    onChange={(e) => setEmployeeForm({ ...employeeForm, email_address: e.target.value })}
                                    required
                                    className="modal-input"
                                />
                            </div>

                            <div className="form-row-2">
                                <div className="form-group">
                                    <label>ROLE *</label>
                                    <select
                                        value={employeeForm.role}
                                        onChange={(e) => setEmployeeForm({ ...employeeForm, role: e.target.value })}
                                        className="modal-select"
                                    >
                                        <option value="technician">Technician</option>
                                        <option value="office_staff">Office Staff</option>
                                        <option value="admin">Administrator / Manager</option>
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>DESIGNATION / JOB TITLE</label>
                                    <input
                                        type="text"
                                        placeholder="AC Technician"
                                        value={employeeForm.designation}
                                        onChange={(e) => setEmployeeForm({ ...employeeForm, designation: e.target.value })}
                                        className="modal-input"
                                    />
                                </div>
                            </div>

                            <div className="form-row-2">
                                <div className="form-group">
                                    <label>MONTHLY BASE SALARY (₹) *</label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={employeeForm.base_salary}
                                        onChange={(e) => setEmployeeForm({ ...employeeForm, base_salary: Number(e.target.value) })}
                                        required
                                        className="modal-input"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>PHONE NUMBER</label>
                                    <input
                                        type="text"
                                        placeholder="+91 98250 00000"
                                        value={employeeForm.phone}
                                        onChange={(e) => setEmployeeForm({ ...employeeForm, phone: e.target.value })}
                                        className="modal-input"
                                    />
                                </div>
                            </div>

                            <div className="modal-actions-row">
                                <button type="button" onClick={() => setIsEmployeeModalOpen(false)} className="btn-modal-cancel">
                                    Cancel
                                </button>
                                <button type="submit" disabled={submittingEmployee} className="btn-modal-submit">
                                    {submittingEmployee ? 'Creating...' : 'Save Employee Record'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL: MARK ATTENDANCE */}
            {isAttendanceModalOpen && (
                <div className="drawer-overlay print-hide" onClick={() => setIsAttendanceModalOpen(false)}>
                    <div className="lead-modal-box" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <div>
                                <span className="modal-badge">ATTENDANCE ENTRY</span>
                                <h2>Mark Daily Attendance</h2>
                            </div>
                            <button className="btn-close-modal" onClick={() => setIsAttendanceModalOpen(false)}>
                                <X size={20} />
                            </button>
                        </div>

                        {attendanceError && (
                            <div className="modal-error-banner">
                                <AlertCircle size={16} /> {attendanceError}
                            </div>
                        )}

                        <form onSubmit={handleAttendanceSubmit} className="modal-form">
                            <div className="form-group">
                                <label>SELECT EMPLOYEE / WORKER *</label>
                                <select
                                    value={attendanceForm.admin_id || selectedStaffId}
                                    onChange={(e) => handleAttendanceStaffChange(e.target.value)}
                                    className="modal-select font-bold text-gray-900"
                                >
                                    {staffList.map(st => (
                                        <option key={st.id} value={st.id}>
                                            {st.full_name} ({st.designation || st.role || 'Staff'})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-row-2">
                                <div className="form-group">
                                    <label>ATTENDANCE DATE *</label>
                                    <input
                                        type="date"
                                        value={attendanceForm.attendance_date}
                                        onChange={(e) => setAttendanceForm({ ...attendanceForm, attendance_date: e.target.value })}
                                        required
                                        className="modal-input"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>ATTENDANCE STATUS *</label>
                                    <select
                                        value={attendanceForm.status}
                                        onChange={(e) => setAttendanceForm({ ...attendanceForm, status: e.target.value })}
                                        className="modal-select"
                                    >
                                        <option value="present">Present (Full Day)</option>
                                        <option value="absent">Absent</option>
                                        <option value="half_day">Half Day</option>
                                        <option value="on_leave">On Leave</option>
                                    </select>
                                </div>
                            </div>

                            <div className="form-row-2">
                                <div className="form-group">
                                    <label>CHECK-IN TIME</label>
                                    <input
                                        type="time"
                                        value={attendanceForm.check_in_time}
                                        onChange={(e) => setAttendanceForm({ ...attendanceForm, check_in_time: e.target.value })}
                                        className="modal-input"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>CHECK-OUT TIME</label>
                                    <input
                                        type="time"
                                        value={attendanceForm.check_out_time}
                                        onChange={(e) => setAttendanceForm({ ...attendanceForm, check_out_time: e.target.value })}
                                        className="modal-input"
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label>NOTES / REASON FOR LEAVE</label>
                                <textarea
                                    rows={2}
                                    placeholder="e.g. Worked late on customer site #104"
                                    value={attendanceForm.notes}
                                    onChange={(e) => setAttendanceForm({ ...attendanceForm, notes: e.target.value })}
                                    className="modal-textarea"
                                />
                            </div>

                            <div className="modal-actions-row">
                                <button type="button" onClick={() => setIsAttendanceModalOpen(false)} className="btn-modal-cancel">
                                    Cancel
                                </button>
                                <button type="submit" disabled={submittingAttendance} className="btn-modal-submit">
                                    {submittingAttendance ? 'Saving...' : 'Save Attendance Record'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL: GENERATE SALARY SLIP (WITH STAFF SELECTOR) */}
            {isSalaryModalOpen && (
                <div className="drawer-overlay print-hide" onClick={() => setIsSalaryModalOpen(false)}>
                    <div className="lead-modal-box modal-wide" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <div>
                                <span className="modal-badge">AUTOMATED PAYROLL CALCULATOR</span>
                                <h2>Generate Monthly Salary Slip</h2>
                            </div>
                            <button className="btn-close-modal" onClick={() => setIsSalaryModalOpen(false)}>
                                <X size={20} />
                            </button>
                        </div>

                        {salaryError && (
                            <div className="modal-error-banner">
                                <AlertCircle size={16} /> {salaryError}
                            </div>
                        )}

                        <form onSubmit={handleSalarySubmit} className="modal-form">
                            {/* SELECT WORKER / EMPLOYEE DROPDOWN */}
                            <div className="form-group">
                                <label>SELECT EMPLOYEE / WORKER NAME *</label>
                                <select
                                    value={salaryForm.admin_id || selectedStaffId}
                                    onChange={(e) => handleSalaryStaffChange(e.target.value)}
                                    className="modal-select font-bold text-gray-900"
                                >
                                    {staffList.map(st => (
                                        <option key={st.id} value={st.id}>
                                            {st.full_name} ({st.designation || st.role || 'Staff'})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-row-2">
                                <div className="form-group">
                                    <label>PAYROLL MONTH *</label>
                                    <select
                                        value={salaryForm.slip_month}
                                        onChange={(e) => {
                                            const m = Number(e.target.value);
                                            setSalaryForm(prev => ({ ...prev, slip_month: m }));
                                            fetchAttendanceSummary(salaryForm.admin_id || selectedStaffId, m, salaryForm.slip_year);
                                        }}
                                        className="modal-select"
                                    >
                                        {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
                                            <option key={m} value={m}>{new Date(2026, m - 1).toLocaleString('default', { month: 'long' })}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>PAYROLL YEAR *</label>
                                    <input
                                        type="number"
                                        value={salaryForm.slip_year}
                                        onChange={(e) => setSalaryForm({ ...salaryForm, slip_year: Number(e.target.value) })}
                                        required
                                        className="modal-input"
                                    />
                                </div>
                            </div>

                            {/* ATTENDANCE SUMMARY PREVIEW */}
                            <div className="payroll-summary-banner">
                                <span>Attendance Summary:</span>
                                <strong>Present: {attendanceSummary?.summary?.present || 0} days</strong> |
                                <span>Half Days: {attendanceSummary?.summary?.half_day || 0}</span> |
                                <span>Absences: {attendanceSummary?.summary?.absent || 0}</span>
                            </div>

                            <div className="form-row-2">
                                <div className="form-group">
                                    <label>MONTHLY BASIC SALARY (₹) *</label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={salaryForm.basic_salary}
                                        onChange={(e) => setSalaryForm({ ...salaryForm, basic_salary: Number(e.target.value) })}
                                        required
                                        className="modal-input"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>ALLOWANCES / HRA (₹)</label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={salaryForm.allowances}
                                        onChange={(e) => setSalaryForm({ ...salaryForm, allowances: Number(e.target.value) })}
                                        className="modal-input"
                                    />
                                </div>
                            </div>

                            <div className="form-row-2">
                                <div className="form-group">
                                    <label>PERFORMANCE BONUS (₹)</label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={salaryForm.bonus}
                                        onChange={(e) => setSalaryForm({ ...salaryForm, bonus: Number(e.target.value) })}
                                        className="modal-input"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>ADVANCE SALARY DEDUCTION (₹)</label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={salaryForm.advance_deduction}
                                        onChange={(e) => setSalaryForm({ ...salaryForm, advance_deduction: Number(e.target.value) })}
                                        className="modal-input"
                                    />
                                </div>
                            </div>

                            <div className="form-row-2">
                                <div className="form-group">
                                    <label>OTHER DEDUCTIONS / FINES (₹)</label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={salaryForm.deductions}
                                        onChange={(e) => setSalaryForm({ ...salaryForm, deductions: Number(e.target.value) })}
                                        className="modal-input"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>PAYMENT STATUS *</label>
                                    <select
                                        value={salaryForm.payment_status}
                                        onChange={(e) => setSalaryForm({ ...salaryForm, payment_status: e.target.value })}
                                        className="modal-select"
                                    >
                                        <option value="paid">Fully Paid</option>
                                        <option value="partially_paid">Partially Paid</option>
                                        <option value="pending">Pending Payment</option>
                                    </select>
                                </div>
                            </div>

                            <div className="gst-preview-box">
                                <div className="gst-row"><span>Gross Salary:</span> <strong>{formatCurr(calcGross)}</strong></div>
                                <div className="gst-row"><span>Total Deductions:</span> <span className="text-rose-600 font-bold">{formatCurr(calcDeductions)}</span></div>
                                <div className="gst-row total-row"><span>NET PAYABLE SALARY:</span> <strong className="text-emerald-700">{formatCurr(calcNet)}</strong></div>
                            </div>

                            <div className="modal-actions-row">
                                <button type="button" onClick={() => setIsSalaryModalOpen(false)} className="btn-modal-cancel">
                                    Cancel
                                </button>
                                <button type="submit" disabled={submittingSalary} className="btn-modal-submit">
                                    {submittingSalary ? 'Generating...' : 'Confirm & Issue Salary Slip'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL: RECORD SALARY PAYMENT */}
            {isPaymentModalOpen && paymentSlipTarget && (
                <div className="drawer-overlay print-hide" onClick={() => setIsPaymentModalOpen(false)}>
                    <div className="lead-modal-box" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <div>
                                <span className="modal-badge">SALARY DISBURSEMENT</span>
                                <h2>Record Salary Payment</h2>
                                <span className="drawer-id-tag">{paymentSlipTarget.slip_number}</span>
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

                        <form onSubmit={handlePaymentSubmit} className="modal-form">
                            <div className="form-group">
                                <label>AMOUNT TO PAY (₹) *</label>
                                <input
                                    type="number"
                                    min="1"
                                    max={paymentSlipTarget.amount_due || paymentSlipTarget.net_pay}
                                    value={paymentForm.amount}
                                    onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })}
                                    required
                                    className="modal-input"
                                />
                            </div>

                            <div className="form-group">
                                <label>PAYMENT METHOD *</label>
                                <select
                                    value={paymentForm.payment_method}
                                    onChange={(e) => setPaymentForm({ ...paymentForm, payment_method: e.target.value })}
                                    className="modal-select"
                                >
                                    <option value="bank_transfer">Bank Transfer (NEFT/IMPS)</option>
                                    <option value="upi">UPI / GPay / PhonePe</option>
                                    <option value="cash">Cash Payment</option>
                                    <option value="cheque">Cheque</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label>REMARKS / TRANSACTION REF</label>
                                <input
                                    type="text"
                                    placeholder="e.g. UTR Ref #992821"
                                    value={paymentForm.notes}
                                    onChange={(e) => setPaymentForm({ ...paymentForm, notes: e.target.value })}
                                    className="modal-input"
                                />
                            </div>

                            <div className="modal-actions-row">
                                <button type="button" onClick={() => setIsPaymentModalOpen(false)} className="btn-modal-cancel">
                                    Cancel
                                </button>
                                <button type="submit" disabled={submittingPayment} className="btn-modal-submit">
                                    {submittingPayment ? 'Saving...' : 'Confirm Salary Payment'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* PRINTABLE SALARY SLIP RECEIPT MODAL (EXACT MATCH TO PAYMENT RECEIPT REFERENCE PHOTO) */}
            {selectedSlip && (
                <div className="drawer-overlay" onClick={() => setSelectedSlip(null)}>
                    <div className="lead-modal-box modal-wide printable-slip-box" onClick={(e) => e.stopPropagation()}>
                        <div className="print-actions-bar print-hide">
                            <button onClick={handlePrintSlip} className="btn-primary-action">
                                <Printer size={16} /> Print Salary Receipt / Download PDF
                            </button>
                            <button className="btn-close-modal" onClick={() => setSelectedSlip(null)}>
                                <X size={20} />
                            </button>
                        </div>

                        {/* PRINTABLE PAYMENT RECEIPT CONTAINER */}
                        <div className="salary-receipt-card">
                            {/* TOP HEADER: BRAND LOGO & RECEIPT TITLE */}
                            <div className="receipt-header-row">
                                <div className="brand-logo-area">
                                    <div className="logo-svg-placeholder">
                                        <Building size={32} className="text-blue-900" />
                                    </div>
                                    <span className="brand-title-sm font-bold tracking-tight">PRINCE AC</span>
                                </div>
                                <div className="receipt-title-tag">
                                    SALARY PAYMENT RECEIPT
                                </div>
                            </div>

                            {/* CENTER BRAND NAME & SUBTITLE */}
                            <div className="center-brand-banner">
                                <h1 className="main-company-title">PRINCE AC</h1>
                                <p className="company-sub-tag">AC Repair • Installation • Maintenance</p>
                            </div>

                            <div className="company-divider-line"></div>

                            {/* METADATA STRIP: RECEIPT NO & INVOICE DATE */}
                            <div className="meta-info-strip">
                                <div className="meta-item">
                                    <FileText size={16} className="text-amber-700" />
                                    <span className="meta-label">Receipt No. :</span>
                                    <strong className="meta-val font-mono">{selectedSlip.slip_number || `SLIP-${selectedSlip.id}`}</strong>
                                </div>
                                <div className="meta-item">
                                    <Calendar size={16} className="text-red-600" />
                                    <span className="meta-label">PAY DATE :</span>
                                    <strong className="meta-val">{selectedSlip.payment_date || new Date().toISOString().split('T')[0]}</strong>
                                </div>
                            </div>

                            <div className="company-divider-line"></div>

                            {/* SECTION 1: EMPLOYEE DETAILS */}
                            <div className="receipt-section-block">
                                <div className="section-dark-pill">
                                    EMPLOYEE / WORKER DETAILS
                                </div>
                                <div className="details-rows-list">
                                    <div className="detail-row">
                                        <span className="detail-icon"><User size={16} /></span>
                                        <span className="detail-label">Employee Name</span>
                                        <span className="detail-colon">:</span>
                                        <span className="detail-val font-semibold">{selectedSlip.full_name || currentStaffObj.full_name || 'Staff Member'}</span>
                                    </div>
                                    <div className="detail-row">
                                        <span className="detail-icon"><Phone size={16} /></span>
                                        <span className="detail-label">Mobile</span>
                                        <span className="detail-colon">:</span>
                                        <span className="detail-val">{selectedSlip.phone || currentStaffObj.phone || '+91 83474 46858'}</span>
                                    </div>
                                    <div className="detail-row">
                                        <span className="detail-icon"><Briefcase size={16} /></span>
                                        <span className="detail-label">Designation</span>
                                        <span className="detail-colon">:</span>
                                        <span className="detail-val">{selectedSlip.designation || selectedSlip.role || 'AC Technician'}</span>
                                    </div>
                                    <div className="detail-row">
                                        <span className="detail-icon"><Calendar size={16} /></span>
                                        <span className="detail-label">Pay Period</span>
                                        <span className="detail-colon">:</span>
                                        <span className="detail-val">{new Date(2026, selectedSlip.slip_month - 1).toLocaleString('default', { month: 'long' })} {selectedSlip.slip_year} ({selectedSlip.days_present || 0} Days Present)</span>
                                    </div>
                                </div>
                            </div>

                            {/* SECTION 2: SALARY PAYMENT SUMMARY */}
                            <div className="receipt-section-block">
                                <div className="section-dark-pill">
                                    PAYMENT SUMMARY
                                </div>

                                <div className="payment-summary-table">
                                    <div className="summary-row">
                                        <span className="summary-row-label">Monthly Basic Salary</span>
                                        <span className="summary-row-val">{formatCurr(selectedSlip.basic_salary)}</span>
                                    </div>
                                    <div className="summary-row">
                                        <span className="summary-row-label">Allowances / HRA</span>
                                        <span className="summary-row-val">{formatCurr(selectedSlip.allowances || 0)}</span>
                                    </div>
                                    <div className="summary-row">
                                        <span className="summary-row-label">Performance Bonus</span>
                                        <span className="summary-row-val">{formatCurr(selectedSlip.bonus || 0)}</span>
                                    </div>

                                    {Number(selectedSlip.advance_deduction) > 0 && (
                                        <div className="summary-row">
                                            <span className="summary-row-label text-rose-600">Advance Salary Deduction</span>
                                            <span className="summary-row-val text-rose-600">- {formatCurr(selectedSlip.advance_deduction)}</span>
                                        </div>
                                    )}

                                    {Number(selectedSlip.deductions) > 0 && (
                                        <div className="summary-row">
                                            <span className="summary-row-label text-rose-600">Other Deductions / Fines</span>
                                            <span className="summary-row-val text-rose-600">- {formatCurr(selectedSlip.deductions)}</span>
                                        </div>
                                    )}

                                    <div className="summary-divider-dashed"></div>

                                    {/* SUB TOTAL */}
                                    <div className="summary-row font-semibold">
                                        <span className="summary-row-label">Sub Total</span>
                                        <span className="summary-row-val">{formatCurr(selectedSlip.gross_salary || selectedSlip.basic_salary)}</span>
                                    </div>

                                    <div className="summary-divider-dashed"></div>

                                    {/* GRAND TOTAL HIGHLIGHT BOX */}
                                    <div className="total-highlight-card">
                                        <span className="highlight-label">Grand Total (Net Salary)</span>
                                        <span className="highlight-val">{formatCurr(selectedSlip.net_pay || selectedSlip.net_salary)}</span>
                                    </div>

                                    {/* PAID AMOUNT HIGHLIGHT BOX */}
                                    <div className="total-highlight-card">
                                        <span className="highlight-label">Paid Amount</span>
                                        <span className="highlight-val text-emerald-700">{formatCurr(selectedSlip.amount_paid || selectedSlip.net_pay)}</span>
                                    </div>
                                </div>
                            </div>

                            {/* RECEIPT FOOTER */}
                            <div className="receipt-footer">
                                <div className="thank-you-banner">
                                    — ★ Thank you for working with <strong>PRINCE AC</strong> ★ —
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
        </div>
    );
}
