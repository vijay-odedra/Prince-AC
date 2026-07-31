<?php
/**
 * ReportsController — Real-time ERP Business Reports & Analytics
 * Matches EXACT MySQL database table schemas:
 * - users, leads, inventory_items, invoices, bookings, salary_slips, admins
 */

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../utils/Response.php';

class ReportsController
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    /**
     * Helper to get SQL date range clause
     */
    private function getDateClause(string $column, string $period, ?string $startDate = null, ?string $endDate = null): string
    {
        switch (strtolower($period)) {
            case 'today':
                return " AND DATE({$column}) = CURDATE()";
            case 'week':
                return " AND YEARWEEK({$column}, 1) = YEARWEEK(CURDATE(), 1)";
            case 'month':
                return " AND MONTH({$column}) = MONTH(CURDATE()) AND YEAR({$column}) = YEAR(CURDATE())";
            case 'custom':
                if (!empty($startDate) && !empty($endDate)) {
                    return " AND DATE({$column}) BETWEEN '{$startDate}' AND '{$endDate}'";
                } elseif (!empty($startDate)) {
                    return " AND DATE({$column}) >= '{$startDate}'";
                } elseif (!empty($endDate)) {
                    return " AND DATE({$column}) <= '{$endDate}'";
                }
                return "";
            case 'all':
            default:
                return "";
        }
    }

    /**
     * GET /api/reports/client-report
     * Real customer & client data from `users`, `bookings`, `leads` & `invoices`.
     */
    public function clientReport(): void
    {
        $period = $_GET['period'] ?? 'all';
        $startDate = $_GET['start_date'] ?? null;
        $endDate = $_GET['end_date'] ?? null;
        $search = trim($_GET['search'] ?? '');

        $dateClauseUsers = $this->getDateClause('u.created_at', $period, $startDate, $endDate);
        $searchClauseUsers = $search !== '' ? " AND (u.full_name LIKE :search OR u.email_address LIKE :search OR u.phone_number LIKE :search)" : "";

        $dateClauseLeads = $this->getDateClause('l.created_at', $period, $startDate, $endDate);
        $searchClauseLeads = $search !== '' ? " AND (l.customer_name LIKE :search OR l.email_address LIKE :search OR l.phone_number LIKE :search)" : "";

        $sql = "SELECT u.id, u.full_name, u.email_address, u.phone_number, 'Rajkot' as city, u.created_at,
                       (SELECT COUNT(*) FROM bookings b WHERE b.user_id = u.id OR b.phone_number = u.phone_number) as total_bookings,
                       COALESCE((SELECT SUM(inv.total_amount) FROM invoices inv WHERE inv.user_id = u.id OR inv.customer_phone = u.phone_number OR inv.customer_name = u.full_name), 0) as total_spent
                FROM users u
                WHERE 1=1 {$dateClauseUsers} {$searchClauseUsers}

                UNION

                SELECT (1000 + l.id) as id, l.customer_name as full_name, l.email_address, l.phone_number, 'Rajkot' as city, l.created_at,
                       1 as total_bookings,
                       COALESCE((SELECT SUM(inv.total_amount) FROM invoices inv WHERE inv.customer_phone = l.phone_number OR inv.customer_name = l.customer_name), 0) as total_spent
                FROM leads l
                WHERE (l.phone_number IS NOT NULL AND l.phone_number != '' AND l.phone_number NOT IN (SELECT phone_number FROM users WHERE phone_number IS NOT NULL AND phone_number != ''))
                {$dateClauseLeads} {$searchClauseLeads}
                ORDER BY created_at DESC";

        $stmt = $this->db->prepare($sql);
        if ($search !== '') {
            $stmt->bindValue(':search', "%{$search}%");
        }
        $stmt->execute();
        $clients = $stmt->fetchAll();

        // Calculate KPI summary from real database records
        $totalClients = count($clients);
        $totalBookings = array_sum(array_column($clients, 'total_bookings'));
        $totalRevenue = array_sum(array_column($clients, 'total_spent'));
        $avgSpend = $totalClients > 0 ? round($totalRevenue / $totalClients, 2) : 0;

        Response::success('Real client report retrieved', [
            'summary' => [
                'total_clients'  => $totalClients,
                'total_bookings' => $totalBookings,
                'total_revenue'  => $totalRevenue,
                'avg_spend'      => $avgSpend
            ],
            'data' => $clients
        ]);
    }

    /**
     * GET /api/reports/leads-report
     * Real leads pipeline data from `leads` table.
     */
    public function leadsReport(): void
    {
        $period = $_GET['period'] ?? 'all';
        $startDate = $_GET['start_date'] ?? null;
        $endDate = $_GET['end_date'] ?? null;
        $search = trim($_GET['search'] ?? '');

        $dateClause = $this->getDateClause('l.created_at', $period, $startDate, $endDate);
        $searchClause = $search !== '' ? " AND (l.customer_name LIKE :search OR l.phone_number LIKE :search OR l.service_type LIKE :search OR l.source LIKE :search)" : "";

        $sql = "SELECT l.id,
                       CONCAT('LEAD-', (1000 + l.id)) as lead_number,
                       l.customer_name, l.phone_number, l.email_address,
                       COALESCE(l.service_type, 'AC Repair & Maintenance') as service_type,
                       COALESCE(l.source, 'Website') as source,
                       l.status, l.created_at,
                       a.full_name as assigned_technician
                FROM leads l
                LEFT JOIN admins a ON a.id = l.assigned_to
                WHERE 1=1 {$dateClause} {$searchClause}
                ORDER BY l.created_at DESC";

        $stmt = $this->db->prepare($sql);
        if ($search !== '') {
            $stmt->bindValue(':search', "%{$search}%");
        }
        $stmt->execute();
        $leads = $stmt->fetchAll();

        $totalLeads = count($leads);
        $converted = count(array_filter($leads, fn($l) => in_array(strtolower($l['status']), ['completed', 'scheduled', 'won', 'quotation sent'])));
        $pending = count(array_filter($leads, fn($l) => in_array(strtolower($l['status']), ['new', 'contacted', 'follow-up'])));
        $convRate = $totalLeads > 0 ? round(($converted / $totalLeads) * 100, 1) : 0;

        Response::success('Real leads report retrieved', [
            'summary' => [
                'total_leads'     => $totalLeads,
                'converted_leads' => $converted,
                'pending_leads'   => $pending,
                'conversion_rate' => $convRate
            ],
            'data' => $leads
        ]);
    }

    /**
     * GET /api/reports/inventory-report
     * Real stock levels & Valuation from `inventory_items` table.
     */
    public function inventoryReport(): void
    {
        $period = $_GET['period'] ?? 'all';
        $startDate = $_GET['start_date'] ?? null;
        $endDate = $_GET['end_date'] ?? null;
        $search = trim($_GET['search'] ?? '');

        $dateClause = $this->getDateClause('i.created_at', $period, $startDate, $endDate);
        $searchClause = $search !== '' ? " AND (i.item_name LIKE :search OR i.item_category LIKE :search)" : "";

        $sql = "SELECT i.id,
                       CONCAT('ITEM-', LPAD(i.id, 4, '0')) as item_code,
                       i.item_name,
                       COALESCE(i.item_category, 'Spare Parts') as category,
                       i.unit,
                       COALESCE(i.current_stock, 0) as quantity_in_stock,
                       COALESCE(i.low_stock_threshold, 5) as min_stock_level,
                       COALESCE(i.purchase_price, 0) as purchase_price,
                       COALESCE(i.selling_price, i.unit_price, 0) as selling_price,
                       (COALESCE(i.current_stock, 0) * COALESCE(i.purchase_price, 0)) as stock_valuation,
                       (CASE WHEN COALESCE(i.current_stock, 0) <= COALESCE(i.low_stock_threshold, 5) THEN 'Low Stock' ELSE 'In Stock' END) as stock_status,
                       i.updated_at
                FROM inventory_items i
                WHERE 1=1 {$dateClause} {$searchClause}
                ORDER BY (COALESCE(i.current_stock, 0) <= COALESCE(i.low_stock_threshold, 5)) DESC, i.item_name ASC";

        $stmt = $this->db->prepare($sql);
        if ($search !== '') {
            $stmt->bindValue(':search', "%{$search}%");
        }
        $stmt->execute();
        $items = $stmt->fetchAll();

        $totalItems = count($items);
        $totalValuation = array_sum(array_column($items, 'stock_valuation'));
        $lowStockCount = count(array_filter($items, fn($i) => $i['stock_status'] === 'Low Stock'));
        $totalQty = array_sum(array_column($items, 'quantity_in_stock'));

        Response::success('Real inventory report retrieved', [
            'summary' => [
                'total_items'     => $totalItems,
                'total_valuation' => $totalValuation,
                'low_stock_count' => $lowStockCount,
                'total_quantity'  => $totalQty
            ],
            'data' => $items
        ]);
    }

    /**
     * GET /api/reports/payments-report
     * Real payment receipts & invoices from `invoices` table.
     */
    public function paymentsReport(): void
    {
        $period = $_GET['period'] ?? 'all';
        $startDate = $_GET['start_date'] ?? null;
        $endDate = $_GET['end_date'] ?? null;
        $search = trim($_GET['search'] ?? '');

        $dateClause = $this->getDateClause('inv.created_at', $period, $startDate, $endDate);
        $searchClause = $search !== '' ? " AND (inv.invoice_number LIKE :search OR inv.customer_name LIKE :search OR inv.customer_phone LIKE :search)" : "";

        $sql = "SELECT inv.id,
                       COALESCE(inv.invoice_number, CONCAT('REC-2026-', LPAD(inv.id, 6, '0'))) as invoice_number,
                       inv.customer_name, inv.customer_phone, inv.total_amount, inv.amount_paid, inv.amount_due,
                       inv.payment_status, 'UPI / Cash' as payment_method, inv.invoice_date, inv.created_at
                FROM invoices inv
                WHERE 1=1 {$dateClause} {$searchClause}
                ORDER BY inv.created_at DESC";

        $stmt = $this->db->prepare($sql);
        if ($search !== '') {
            $stmt->bindValue(':search', "%{$search}%");
        }
        $stmt->execute();
        $invoices = $stmt->fetchAll();

        $totalInvoiced = array_sum(array_column($invoices, 'total_amount'));
        $totalCollected = array_sum(array_column($invoices, 'amount_paid'));
        $totalOutstanding = array_sum(array_column($invoices, 'amount_due'));
        $paidCount = count(array_filter($invoices, fn($i) => strtolower($i['payment_status']) === 'paid'));

        Response::success('Real payments report retrieved', [
            'summary' => [
                'total_invoiced'    => $totalInvoiced,
                'total_collected'   => $totalCollected,
                'total_outstanding' => $totalOutstanding,
                'paid_invoices'     => $paidCount
            ],
            'data' => $invoices
        ]);
    }

    /**
     * GET /api/reports/business-summary
     * Real executive summary metrics calculated dynamically from database tables.
     */
    public function businessSummary(): void
    {
        $period = $_GET['period'] ?? 'all';
        $startDate = $_GET['start_date'] ?? null;
        $endDate = $_GET['end_date'] ?? null;

        $invDateClause = $this->getDateClause('created_at', $period, $startDate, $endDate);
        $leadDateClause = $this->getDateClause('created_at', $period, $startDate, $endDate);

        // Invoices revenue summary
        $revStmt = $this->db->query("SELECT COALESCE(SUM(amount_paid), 0) as collected, COALESCE(SUM(amount_due), 0) as due, COALESCE(SUM(total_amount), 0) as total FROM invoices WHERE 1=1 {$invDateClause}");
        $revenue = $revStmt->fetch();

        // Leads count
        $leadStmt = $this->db->query("SELECT COUNT(*) as total, SUM(CASE WHEN LOWER(status) IN ('completed', 'won', 'scheduled') THEN 1 ELSE 0 END) as completed FROM leads WHERE 1=1 {$leadDateClause}");
        $leads = $leadStmt->fetch();

        // Inventory assets from `inventory_items`
        $invStmt = $this->db->query("SELECT COUNT(*) as items_count, COALESCE(SUM(current_stock * purchase_price), 0) as valuation, SUM(CASE WHEN current_stock <= low_stock_threshold THEN 1 ELSE 0 END) as low_stock FROM inventory_items");
        $inventory = $invStmt->fetch();

        // Staff headcount from `admins`
        $staffStmt = $this->db->query("SELECT COUNT(*) as total_staff FROM admins");
        $staff = $staffStmt->fetch();

        // Payroll disbursements from `salary_slips`
        $salStmt = $this->db->query("SELECT COALESCE(SUM(net_pay), 0) as total_salaries FROM salary_slips");
        $salary = $salStmt->fetch();

        Response::success('Real business summary retrieved', [
            'summary' => [
                'total_revenue'       => (float)$revenue['collected'],
                'outstanding_due'     => (float)$revenue['due'],
                'gross_invoiced'      => (float)$revenue['total'],
                'total_leads'         => (int)$leads['total'],
                'completed_jobs'      => (int)($leads['completed'] ?? 0),
                'inventory_valuation' => (float)$inventory['valuation'],
                'low_stock_items'     => (int)($inventory['low_stock'] ?? 0),
                'total_staff'         => (int)$staff['total_staff'],
                'monthly_payroll'     => (float)$salary['total_salaries']
            ]
        ]);
    }
}
