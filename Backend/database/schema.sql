-- ============================================================
-- PRINCE AC — FULL DATABASE SCHEMA
-- Commercial AC Repair & Installation Business Platform
-- Charset: utf8mb4 | Engine: InnoDB
-- ============================================================

CREATE DATABASE IF NOT EXISTS prince_ac CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE prince_ac;

-- ============================================================
-- MODULE: AUTH — Customers
-- ============================================================
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_name VARCHAR(100) NOT NULL UNIQUE,
    full_name VARCHAR(150) NOT NULL,
    email_address VARCHAR(150) NOT NULL UNIQUE,
    phone_number VARCHAR(20) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    reset_token VARCHAR(255) DEFAULT NULL,
    reset_token_expires_at DATETIME DEFAULT NULL,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_users_email (email_address),
    INDEX idx_users_phone (phone_number)
) ENGINE=InnoDB;

-- ============================================================
-- MODULE: AUTH — Admins / Staff / Technicians
-- (single table, differentiated by role)
-- ============================================================
CREATE TABLE admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(150) NOT NULL,
    email_address VARCHAR(150) NOT NULL UNIQUE,
    phone_number VARCHAR(20) DEFAULT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('admin', 'office_staff', 'technician') NOT NULL DEFAULT 'office_staff',
    reset_token VARCHAR(255) DEFAULT NULL,
    reset_token_expires_at DATETIME DEFAULT NULL,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_admins_email (email_address),
    INDEX idx_admins_role (role)
) ENGINE=InnoDB;

-- ============================================================
-- Technician-specific operational data (extends admins where role='technician')
-- ============================================================
CREATE TABLE technicians (
    id INT AUTO_INCREMENT PRIMARY KEY,
    admin_id INT NOT NULL,
    specialization VARCHAR(150) DEFAULT NULL,
    is_available TINYINT(1) NOT NULL DEFAULT 1,
    current_status ENUM('available', 'on_visit', 'off_duty') NOT NULL DEFAULT 'available',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (admin_id) REFERENCES admins(id) ON DELETE CASCADE,
    INDEX idx_tech_availability (is_available)
) ENGINE=InnoDB;

-- ============================================================
-- MODULE: SERVICES (dynamic list for booking form dropdown)
-- ============================================================
CREATE TABLE services (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    description TEXT DEFAULT NULL,
    icon_key VARCHAR(50) DEFAULT NULL,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

INSERT INTO services (name, description, icon_key, is_active) VALUES
('VRF Air Conditioning Systems', 'Variable Refrigerant Flow system installation and repair', 'vrf', 1),
('Ductable Air Conditioning Systems', 'Ducted central AC installation, service, and repair', 'ductable', 1),
('Package Air Conditioning Units', 'Package unit AC installation and maintenance', 'package', 1),
('HVAC Testing & Commissioning', 'Full HVAC system testing and commissioning services', 'hvac_testing', 1);

-- ============================================================
-- MODULE: BOOKINGS (Public website booking form)
-- ============================================================
CREATE TABLE bookings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT DEFAULT NULL,
    full_name VARCHAR(150) NOT NULL,
    email_address VARCHAR(150) NOT NULL,
    phone_number VARCHAR(20) NOT NULL,
    service_location_address TEXT NOT NULL,
    dispatch_mode ENUM('standard_onsite_visit', 'emergency_dispatch_24_7') NOT NULL DEFAULT 'standard_onsite_visit',
    preferred_time_slot ENUM('morning_9_12', 'afternoon_12_4', 'evening_4_8') NOT NULL,
    select_date DATE NOT NULL,
    select_time_slot VARCHAR(50) NOT NULL,
    message_requirements TEXT DEFAULT NULL,
    booking_status ENUM('pending', 'confirmed', 'technician_assigned', 'in_progress', 'completed', 'cancelled') NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_bookings_date (select_date),
    INDEX idx_bookings_status (booking_status),
    INDEX idx_bookings_created (created_at)
) ENGINE=InnoDB;

-- Many-to-many: a booking can have multiple services selected
CREATE TABLE booking_services (
    id INT AUTO_INCREMENT PRIMARY KEY,
    booking_id INT NOT NULL,
    service_id INT NOT NULL,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
    FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE CASCADE,
    UNIQUE KEY uniq_booking_service (booking_id, service_id)
) ENGINE=InnoDB;

-- ============================================================
-- MODULE: CONTACT MESSAGES
-- ============================================================
CREATE TABLE contact_messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(150) NOT NULL,
    email_address VARCHAR(150) NOT NULL,
    phone_number VARCHAR(20) NOT NULL,
    inquiry_topic ENUM('general_inquiry', 'ac_repair_request', 'commercial_hvac', 'amc_maintenance') NOT NULL DEFAULT 'general_inquiry',
    message_requirements VARCHAR(500) NOT NULL,
    is_read TINYINT(1) NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_contact_created (created_at)
) ENGINE=InnoDB;

-- ============================================================
-- MODULE: CRM — LEADS
-- ============================================================
CREATE TABLE leads (
    id INT AUTO_INCREMENT PRIMARY KEY,
    booking_id INT DEFAULT NULL,
    contact_message_id INT DEFAULT NULL,
    customer_name VARCHAR(150) NOT NULL,
    phone_number VARCHAR(20) NOT NULL,
    email_address VARCHAR(150) DEFAULT NULL,
    source ENUM('Website', 'Website - Contact Form', 'Phone Call', 'WhatsApp', 'Walk-in', 'Referral', 'Other') NOT NULL DEFAULT 'Website',
    service_type VARCHAR(150) DEFAULT NULL,
    status ENUM('New', 'Contacted', 'Follow-up', 'Quotation Sent', 'Won', 'Lost') NOT NULL DEFAULT 'New',
    assigned_to INT DEFAULT NULL,
    follow_up_due DATETIME DEFAULT NULL,
    notes TEXT DEFAULT NULL,
    created_by INT DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE SET NULL,
    FOREIGN KEY (contact_message_id) REFERENCES contact_messages(id) ON DELETE SET NULL,
    FOREIGN KEY (assigned_to) REFERENCES admins(id) ON DELETE SET NULL,
    FOREIGN KEY (created_by) REFERENCES admins(id) ON DELETE SET NULL,
    INDEX idx_leads_status (status),
    INDEX idx_leads_source (source),
    INDEX idx_leads_follow_up (follow_up_due),
    INDEX idx_leads_created (created_at)
) ENGINE=InnoDB;

CREATE TABLE lead_status_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    lead_id INT NOT NULL,
    status ENUM('New', 'Contacted', 'Follow-up', 'Quotation Sent', 'Won', 'Lost') NOT NULL,
    changed_by INT DEFAULT NULL,
    changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE,
    FOREIGN KEY (changed_by) REFERENCES admins(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ============================================================
-- MODULE: CRM — TECHNICIAN VISITS / SCHEDULE
-- ============================================================
CREATE TABLE visits (
    id INT AUTO_INCREMENT PRIMARY KEY,
    booking_id INT DEFAULT NULL,
    lead_id INT DEFAULT NULL,
    technician_id INT NOT NULL,
    visit_date DATE NOT NULL,
    visit_time_slot VARCHAR(50) NOT NULL,
    visit_status ENUM('scheduled', 'in_progress', 'completed', 'cancelled', 'rescheduled') NOT NULL DEFAULT 'scheduled',
    address TEXT DEFAULT NULL,
    notes TEXT DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE SET NULL,
    FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE SET NULL,
    FOREIGN KEY (technician_id) REFERENCES admins(id) ON DELETE CASCADE,
    INDEX idx_visits_date (visit_date),
    INDEX idx_visits_tech (technician_id)
) ENGINE=InnoDB;

-- ============================================================
-- MODULE: ERP — BILLING (Invoices, Line Items, Payments)
-- ============================================================
CREATE TABLE invoices (
    id INT AUTO_INCREMENT PRIMARY KEY,
    invoice_number VARCHAR(50) NOT NULL UNIQUE,
    booking_id INT DEFAULT NULL,
    user_id INT DEFAULT NULL,
    customer_name VARCHAR(150) NOT NULL,
    customer_gstin VARCHAR(20) DEFAULT NULL,
    billing_address TEXT DEFAULT NULL,
    customer_state VARCHAR(100) DEFAULT NULL,
    company_state VARCHAR(100) NOT NULL DEFAULT 'Gujarat',
    subtotal DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    cgst_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    sgst_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    igst_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    total_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    amount_paid DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    amount_due DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    payment_status ENUM('unpaid', 'partial', 'paid') NOT NULL DEFAULT 'unpaid',
    invoice_date DATE NOT NULL,
    due_date DATE DEFAULT NULL,
    created_by INT DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE SET NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (created_by) REFERENCES admins(id) ON DELETE SET NULL,
    INDEX idx_invoices_status (payment_status),
    INDEX idx_invoices_date (invoice_date)
) ENGINE=InnoDB;

CREATE TABLE invoice_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    invoice_id INT NOT NULL,
    item_description VARCHAR(255) NOT NULL,
    quantity DECIMAL(10,2) NOT NULL DEFAULT 1.00,
    unit_price DECIMAL(12,2) NOT NULL,
    gst_rate DECIMAL(5,2) NOT NULL DEFAULT 18.00,
    line_total DECIMAL(12,2) NOT NULL,
    FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE payments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    invoice_id INT NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    payment_method ENUM('cash', 'card', 'upi', 'bank_transfer', 'cheque', 'other') NOT NULL DEFAULT 'cash',
    payment_reference VARCHAR(100) DEFAULT NULL,
    payment_date DATE NOT NULL,
    recorded_by INT DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE,
    FOREIGN KEY (recorded_by) REFERENCES admins(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ============================================================
-- MODULE: ERP — INVENTORY
-- ============================================================
CREATE TABLE inventory_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    item_name VARCHAR(150) NOT NULL,
    item_category VARCHAR(100) DEFAULT NULL,
    unit VARCHAR(30) NOT NULL DEFAULT 'pcs',
    current_stock DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    low_stock_threshold DECIMAL(10,2) NOT NULL DEFAULT 5.00,
    unit_price DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_inventory_stock (current_stock)
) ENGINE=InnoDB;

CREATE TABLE stock_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    item_id INT NOT NULL,
    change_type ENUM('stock_in', 'stock_out') NOT NULL,
    quantity DECIMAL(10,2) NOT NULL,
    reason VARCHAR(255) DEFAULT NULL,
    recorded_by INT DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (item_id) REFERENCES inventory_items(id) ON DELETE CASCADE,
    FOREIGN KEY (recorded_by) REFERENCES admins(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ============================================================
-- MODULE: ERP — STAFF (Attendance + Salary)
-- ============================================================
CREATE TABLE attendance (
    id INT AUTO_INCREMENT PRIMARY KEY,
    admin_id INT NOT NULL,
    attendance_date DATE NOT NULL,
    status ENUM('present', 'absent', 'half_day', 'on_leave') NOT NULL DEFAULT 'present',
    check_in_time TIME DEFAULT NULL,
    check_out_time TIME DEFAULT NULL,
    marked_by INT DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (admin_id) REFERENCES admins(id) ON DELETE CASCADE,
    FOREIGN KEY (marked_by) REFERENCES admins(id) ON DELETE SET NULL,
    UNIQUE KEY uniq_attendance_day (admin_id, attendance_date)
) ENGINE=InnoDB;

CREATE TABLE salary_slips (
    id INT AUTO_INCREMENT PRIMARY KEY,
    admin_id INT NOT NULL,
    slip_month INT NOT NULL,
    slip_year INT NOT NULL,
    basic_salary DECIMAL(12,2) NOT NULL,
    allowances DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    deductions DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    net_pay DECIMAL(12,2) NOT NULL,
    days_present INT NOT NULL DEFAULT 0,
    days_absent INT NOT NULL DEFAULT 0,
    generated_by INT DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (admin_id) REFERENCES admins(id) ON DELETE CASCADE,
    FOREIGN KEY (generated_by) REFERENCES admins(id) ON DELETE SET NULL,
    UNIQUE KEY uniq_salary_month (admin_id, slip_month, slip_year)
) ENGINE=InnoDB;

-- ============================================================
-- SEED: Default admin account (password: Admin@098)
-- Hash generated with PHP password_hash() using PASSWORD_BCRYPT
-- IMPORTANT: change this password after first login in production
-- ============================================================
-- Run this separately after generating your own hash — placeholder below
-- INSERT INTO admins (full_name, email_address, password_hash, role)
-- VALUES ('Prince AC Admin', 'admin@princeac.com', '$2y$10$REPLACE_WITH_REAL_HASH', 'admin');
