# Prince AC Backend — Phase 1 (Auth)

## What's included in this phase
- Full database schema (all modules — auth, bookings, CRM, ERP) so no `ALTER TABLE` needed later
- Database connection (PDO)
- JWT generate/verify (pure PHP, no composer dependency needed)
- Customer signup/login
- Admin/staff/technician login (role-based)
- Token verification endpoint (`/api/auth/verify-token`) — used by React to decide whether "Book Service" goes straight to the booking form
- Forgot password / reset password (email sending is stubbed — logs to a file for now)

## Setup steps

### 1. Create the database
```bash
mysql -u root -p
```
```sql
CREATE DATABASE prince_ac CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'princeac_user'@'localhost' IDENTIFIED BY 'yourpassword';
GRANT ALL PRIVILEGES ON prince_ac.* TO 'princeac_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### 2. Import the schema
```bash
mysql -u princeac_user -p prince_ac < database/schema.sql
mysql -u princeac_user -p prince_ac < database/seed_admin.sql
```
This creates the default admin login:
- Email: `admin@princeac.com`
- Password: `Admin@098`

**Change this password after your first login** — either through a future "change password" API or by re-running `generate_admin_seed.php` with a new password and updating the row.

### 3. Update config
Edit `config/db.php` and set your real DB username/password if different from the defaults.

Edit `config/jwt_config.php` and change `JWT_SECRET_KEY` to a random string:
```bash
php -r "echo bin2hex(random_bytes(32));"
```

### 4. Run the backend
```bash
cd backend
php -S localhost:8000
```

### 5. Test with curl
```bash
# Admin login
curl -X POST http://localhost:8000/api/auth/admin-login \
  -H "Content-Type: application/json" \
  -d '{"email_address":"admin@princeac.com","password":"Admin@098"}'

# Verify token (replace TOKEN with the one returned above)
curl http://localhost:8000/api/auth/verify-token \
  -H "Authorization: Bearer TOKEN"
```

## Endpoints created in Phase 1

| Method | Endpoint                      | Auth required | Description                                  |
|--------|--------------------------------|----------------|-----------------------------------------------|
| POST   | /api/auth/customer-signup      | No             | Create a new customer account                 |
| POST   | /api/auth/customer-login       | No             | Customer login (user_name + email + password) |
| POST   | /api/auth/admin-login          | No             | Admin/staff/technician login                  |
| GET    | /api/auth/verify-token         | Yes (Bearer)   | Verify current token is valid                 |
| POST   | /api/auth/forgot-password      | No             | Request password reset link                   |
| POST   | /api/auth/reset-password       | No             | Reset password using reset_token              |

## Regenerate a fresh admin password hash any time
```bash
php database/generate_admin_seed.php "admin@princeac.com" "YourNewPassword" "Prince AC Admin"
```
Copy the printed SQL and run it against your database.

---

# Phase 2 — Booking + Contact + Services + Manual Lead Entry

## What's included in this phase
- Services list API (dynamic dropdown for booking form multi-select)
- Booking creation (auth-gated — matches "Book Service" flow: logged in → direct to form)
- Booking auto-creates a CRM lead instantly (source = "Website")
- Contact form (public) — also auto-creates a CRM lead (source = "Website - Contact Form")
- Manual lead entry (admin/staff only) — for Phone/WhatsApp/Walk-in/Referral leads
- My Bookings (customer can view their own booking history)

## New endpoints

| Method | Endpoint | Auth required | Description |
|--------|-----------|----------------|--------------|
| GET | `/api/services/list` | No | Dynamic services list for booking form dropdown |
| POST | `/api/booking/create` | Yes (customer) | Submit booking → instantly creates a lead |
| GET | `/api/booking/my-bookings` | Yes (customer) | Logged-in customer's booking history |
| POST | `/api/contact/create` | No | Submit contact form → instantly creates a lead |
| POST | `/api/leads/manual-create` | Yes (admin/office_staff) | Log a lead from phone/WhatsApp/walk-in |
| GET | `/api/leads/list` | Yes (admin/office_staff) | Basic lead list |

## Sample requests

### Get services list
```bash
curl http://localhost:8000/api/services/list
```

### Submit a booking (requires customer Bearer token)
```bash
curl -X POST http://localhost:8000/api/booking/create \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_CUSTOMER_TOKEN" \
  -d '{
    "full_name": "Vijay Patel",
    "email_address": "vijay@test.com",
    "phone_number": "+919876543210",
    "service_location_address": "102 Airflow Tower, Main Ring Road, Rajkot",
    "dispatch_mode": "standard_onsite_visit",
    "preferred_time_slot": "morning_9_12",
    "select_date": "2026-08-05",
    "select_time_slot": "09:00 AM - 12:00 PM",
    "services_interested": [1, 3],
    "message_requirements": "AC not cooling properly"
  }'
```
`services_interested` is an array of `service_id` values (integers), matching IDs from `/api/services/list`.

### Submit contact form (no auth needed)
```bash
curl -X POST http://localhost:8000/api/contact/create \
  -H "Content-Type: application/json" \
  -d '{
    "full_name": "Ramesh Shah",
    "email_address": "ramesh@test.com",
    "phone_number": "+919998887777",
    "inquiry_topic": "ac_repair_request",
    "message_requirements": "Need urgent AC repair for my office"
  }'
```

### Manual lead entry (requires admin/staff Bearer token)
```bash
curl -X POST http://localhost:8000/api/leads/manual-create \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -d '{
    "customer_name": "Meera Joshi",
    "phone_number": "+919876500000",
    "source": "WhatsApp",
    "service_type": "AC Installation",
    "notes": "Interested in 2 VRF units for new office"
  }'
```
`source` must be one of: `Phone Call`, `WhatsApp`, `Walk-in`, `Referral`, `Other`.

## Behavior notes (tested and confirmed working)
- **Emergency dispatch bookings** get a follow-up due in 2 hours instead of the default 1 day.
- **Booking → Lead is instant** — no polling, no cron.
- **Multiple services per booking** supported via `booking_services` junction table.
- Contact form `message_requirements` capped at 500 characters, enforced server-side.

---

# Phase 3 — CRM Core (Dashboard, Pipeline, Technician Assignment, Schedule)

## What's included in this phase
- **Live Dashboard** — the single screen that sells the whole product
- **Leads pipeline** — grouped by stage, with status-update + full history timeline
- **Technician management** — create technician accounts, list roster with live availability
- **Technician assignment** — assign a technician to a booking or lead, auto-creates a scheduled visit, auto-pulls address from the booking, includes a double-booking guard
- **Today's Schedule** + **Visit Calendar** (month view)

## New endpoints

| Method | Endpoint | Auth required | Description |
|--------|-----------|----------------|--------------|
| GET | `/api/dashboard/stats` | Yes (admin/office_staff) | All 7 live dashboard numbers in one call |
| GET | `/api/leads/pipeline` | Yes (admin/office_staff) | Leads grouped by stage |
| POST | `/api/leads/update-status` | Yes (admin/office_staff) | Move a lead to a new pipeline stage |
| GET | `/api/leads/history?lead_id=X` | Yes (admin/office_staff) | Full status-change timeline for one lead |
| POST | `/api/leads/assign` | Yes (admin/office_staff) | Assign lead ownership to a staff member |
| POST | `/api/technicians/create` | Yes (admin only) | Create a technician login + profile |
| GET | `/api/technicians/list` | Yes (admin/office_staff) | Roster with live availability/status |
| POST | `/api/technicians/assign` | Yes (admin/office_staff) | Assign technician to booking/lead → creates a visit |
| POST | `/api/technicians/set-availability` | Yes (admin/office_staff/technician) | Update a technician's current status |
| GET | `/api/schedule/today` | Yes (admin/office_staff/technician) | All visits scheduled for today |
| GET | `/api/schedule/calendar?year=2026&month=8` | Yes (admin/office_staff/technician) | Month-wise visit calendar |
| POST | `/api/schedule/update-status` | Yes (admin/office_staff/technician) | Update a visit's status |

## Sample requests

### Dashboard stats
```bash
curl http://localhost:8000/api/dashboard/stats -H "Authorization: Bearer ADMIN_TOKEN"
```

### Create a technician
```bash
curl -X POST http://localhost:8000/api/technicians/create \
  -H "Content-Type: application/json" -H "Authorization: Bearer ADMIN_TOKEN" \
  -d '{
    "full_name": "Rakesh Kumar",
    "email_address": "rakesh@princeac.com",
    "phone_number": "+919876511111",
    "password": "tech123",
    "specialization": "VRF Systems"
  }'
```

### Assign technician to a booking
```bash
curl -X POST http://localhost:8000/api/technicians/assign \
  -H "Content-Type: application/json" -H "Authorization: Bearer ADMIN_TOKEN" \
  -d '{
    "technician_id": 1,
    "booking_id": 2,
    "visit_date": "2026-07-31",
    "visit_time_slot": "12:00 PM - 04:00 PM"
  }'
```
Address is auto-pulled from the booking if you don't pass one explicitly. Use `lead_id` instead of `booking_id` when assigning against a manually-entered lead.

### Move a lead through the pipeline
```bash
curl -X POST http://localhost:8000/api/leads/update-status \
  -H "Content-Type: application/json" -H "Authorization: Bearer ADMIN_TOKEN" \
  -d '{"lead_id": 4, "status": "Contacted"}'
```
Valid `status` values: `New`, `Contacted`, `Follow-up`, `Quotation Sent`, `Won`, `Lost`.

## Behavior notes (tested and confirmed working)
- **Dashboard numbers update live** — submit a booking, refresh the dashboard, counts increment immediately.
- **Double-booking guard** — assigning the same technician to the same date + time slot twice is rejected with a 409.
- **Technician status flips automatically** — assigning a technician sets `current_status` to `on_visit` and `is_available` to `0`.
- **Lead status changes are logged** — every status update writes to `lead_status_history`.

---

# Phase 4 — ERP (Billing, Inventory, Staff) — FINAL PHASE

## What's included in this phase
- **Billing**: invoice creation with automatic GST calculation (CGST+SGST for intra-state, IGST for inter-state), multiple line items, partial/full payment recording, auto-updating due amounts
- **Inventory**: stock items, stock in/out with audit logging, low-stock alerts
- **Staff**: attendance marking (present/absent/half-day/on-leave), monthly summaries, salary slip generation pulling attendance data automatically

## New endpoints

| Method | Endpoint | Auth required | Description |
|--------|-----------|----------------|--------------|
| POST | `/api/billing/create-invoice` | Yes (admin/office_staff) | Create invoice with line items + auto GST calc |
| GET | `/api/billing/invoice?invoice_id=X` | Yes (admin/office_staff) | Full invoice with items + payment history |
| GET | `/api/billing/list-invoices` | Yes (admin/office_staff) | All invoices |
| POST | `/api/billing/record-payment` | Yes (admin/office_staff) | Record a payment (partial or full) |
| POST | `/api/inventory/add-item` | Yes (admin/office_staff) | Add a new stock item |
| GET | `/api/inventory/list` | Yes (admin/office_staff) | All inventory items |
| GET | `/api/inventory/low-stock` | Yes (admin/office_staff) | Items at/below their threshold |
| POST | `/api/inventory/stock-in` | Yes (admin/office_staff) | Add stock (logged) |
| POST | `/api/inventory/stock-out` | Yes (admin/office_staff) | Remove stock (logged, blocked if insufficient) |
| GET | `/api/inventory/stock-logs?item_id=X` | Yes (admin/office_staff) | Full stock movement history for one item |
| POST | `/api/staff/mark-attendance` | Yes (admin/office_staff) | Mark/update attendance for a staff member |
| GET | `/api/staff/attendance-summary?admin_id=X&month=&year=` | Yes (admin/office_staff) | Monthly counts + day-by-day records |
| POST | `/api/staff/generate-salary-slip` | Yes (admin/office_staff) | Generate slip using attendance-derived days |
| GET | `/api/staff/salary-slips?admin_id=X` | Yes (admin/office_staff) | All salary slips for one staff member |

## Sample requests

### Create an invoice (intra-state → CGST+SGST split)
```bash
curl -X POST http://localhost:8000/api/billing/create-invoice \
  -H "Content-Type: application/json" -H "Authorization: Bearer ADMIN_TOKEN" \
  -d '{
    "customer_name": "Anita Mehta",
    "customer_state": "Gujarat",
    "company_state": "Gujarat",
    "items": [
      {"item_description": "AC Repair Service Charge", "quantity": 1, "unit_price": 1500, "gst_rate": 18},
      {"item_description": "Refrigerant Gas Refill", "quantity": 2, "unit_price": 800, "gst_rate": 18}
    ]
  }'
```
Tested result: subtotal ₹3,100 → CGST ₹279 + SGST ₹279 → total ₹3,658. For inter-state customers (different `customer_state`), the same GST goes entirely to `igst_amount` — also tested and confirmed.

### Record a payment
```bash
curl -X POST http://localhost:8000/api/billing/record-payment \
  -H "Content-Type: application/json" -H "Authorization: Bearer ADMIN_TOKEN" \
  -d '{"invoice_id": 1, "amount": 2000, "payment_method": "upi", "payment_reference": "UPI123456"}'
```
Partial payment → `payment_status: "partial"`. Paying the remaining balance → auto-flips to `"paid"`. Overpaying is rejected with 422.

### Add inventory + stock in/out
```bash
curl -X POST http://localhost:8000/api/inventory/add-item \
  -H "Content-Type: application/json" -H "Authorization: Bearer ADMIN_TOKEN" \
  -d '{"item_name": "Copper Pipe 1/4 inch", "item_category": "Piping", "unit": "meter", "current_stock": 10, "low_stock_threshold": 15, "unit_price": 250}'

curl -X POST http://localhost:8000/api/inventory/stock-in \
  -H "Content-Type: application/json" -H "Authorization: Bearer ADMIN_TOKEN" \
  -d '{"item_id": 1, "quantity": 20, "reason": "New purchase from supplier"}'
```
`stock-out` is blocked with a clear error if you try to remove more than what's currently in stock.

### Mark attendance + generate salary slip
```bash
curl -X POST http://localhost:8000/api/staff/mark-attendance \
  -H "Content-Type: application/json" -H "Authorization: Bearer ADMIN_TOKEN" \
  -d '{"admin_id": 3, "attendance_date": "2026-08-01", "status": "present", "check_in_time": "09:00:00", "check_out_time": "18:00:00"}'

curl -X POST http://localhost:8000/api/staff/generate-salary-slip \
  -H "Content-Type: application/json" -H "Authorization: Bearer ADMIN_TOKEN" \
  -d '{"admin_id": 3, "slip_month": 8, "slip_year": 2026, "basic_salary": 25000, "allowances": 2000, "deductions": 500}'
```
`days_present`/`days_absent` are pulled automatically from that month's attendance (half-days count as 0.5). Re-marking the same date overwrites it rather than duplicating.

## Behavior notes (tested and confirmed working)
- **Dashboard now shows real revenue** — `todays_revenue`/`monthly_revenue` reflect actual payments; `due_payments` sums every unpaid/partial invoice.
- **GST split logic tested both ways** — same-state → CGST+SGST 50/50; different-state → full IGST.
- **Overpayment is blocked**.
- **Stock-out respects available quantity**; every movement is logged with who did it and why.
- **Attendance uses upsert semantics** — no duplicate rows for the same staff+date.

## 🎉 All 4 phases complete
The backend now fully covers: Public website (booking + contact + instant CRM lead creation), Auth (customer + admin/staff/technician), CRM (dashboard, pipeline, technician assignment, scheduling), and ERP (billing/GST, inventory, staff attendance + payroll) — everything in the original client requirement.
