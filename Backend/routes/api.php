<?php
/**
 * API Routes — Phase 1 (Auth)
 * All routes are prefixed with /api by index.php
 */

require_once __DIR__ . '/../controllers/AuthController.php';
require_once __DIR__ . '/../controllers/BookingController.php';
require_once __DIR__ . '/../controllers/ContactController.php';
require_once __DIR__ . '/../controllers/ServiceController.php';
require_once __DIR__ . '/../controllers/LeadController.php';
require_once __DIR__ . '/../controllers/DashboardController.php';
require_once __DIR__ . '/../controllers/TechnicianController.php';
require_once __DIR__ . '/../controllers/ScheduleController.php';
require_once __DIR__ . '/../controllers/BillingController.php';
require_once __DIR__ . '/../controllers/InventoryController.php';
require_once __DIR__ . '/../controllers/StaffController.php';
require_once __DIR__ . '/../controllers/ReportsController.php';

/**
 * Simple router: matches $method + $path against a list of routes.
 * $path here is already stripped of the /api prefix, e.g. "/auth/customer-login"
 */
function routeApiRequest(string $method, string $path): void
{
    $authController       = new AuthController();
    $bookingController    = new BookingController();
    $contactController    = new ContactController();
    $serviceController    = new ServiceController();
    $leadController       = new LeadController();
    $dashboardController  = new DashboardController();
    $technicianController = new TechnicianController();
    $scheduleController   = new ScheduleController();
    $billingController    = new BillingController();
    $inventoryController  = new InventoryController();
    $staffController      = new StaffController();
    $reportsController    = new ReportsController();

    $routes = [
        'POST' => [
            '/auth/customer-signup'         => [$authController, 'customerSignup'],
            '/auth/customer-login'          => [$authController, 'customerLogin'],
            '/auth/admin-login'             => [$authController, 'adminLogin'],
            '/auth/forgot-password'         => [$authController, 'forgotPassword'],
            '/auth/reset-password'          => [$authController, 'resetPassword'],
            '/booking/create'               => [$bookingController, 'create'],
            '/contact/create'               => [$contactController, 'create'],
            '/leads/manual-create'          => [$leadController, 'manualCreate'],
            '/leads/update-status'          => [$leadController, 'updateStatus'],
            '/leads/assign'                 => [$leadController, 'assign'],
            '/technicians/create'           => [$technicianController, 'create'],
            '/technicians/assign'           => [$technicianController, 'assign'],
            '/technicians/set-availability' => [$technicianController, 'setAvailability'],
            '/schedule/update-status'       => [$scheduleController, 'updateStatus'],
            '/billing/create-invoice'       => [$billingController, 'createInvoice'],
            '/billing/update-invoice'       => [$billingController, 'updateInvoice'],
            '/billing/delete-invoice'       => [$billingController, 'deleteInvoice'],
            '/billing/record-payment'       => [$billingController, 'recordPayment'],
            '/inventory/add-item'           => [$inventoryController, 'addItem'],
            '/inventory/stock-in'           => [$inventoryController, 'stockIn'],
            '/inventory/stock-out'          => [$inventoryController, 'stockOut'],
            '/inventory/create-supplier'    => [$inventoryController, 'createSupplier'],
            '/inventory/create-purchase'    => [$inventoryController, 'createPurchase'],
            '/staff/mark-attendance'        => [$staffController, 'markAttendance'],
            '/staff/generate-salary-slip'   => [$staffController, 'generateSalarySlip'],
            '/staff/add-employee'           => [$staffController, 'addEmployee'],
            '/staff/record-payment'         => [$staffController, 'recordPayment'],
        ],
        'GET' => [
            '/auth/verify-token'          => [$authController, 'verifyToken'],
            '/booking/my-bookings'        => [$bookingController, 'myBookings'],
            '/services/list'              => [$serviceController, 'list'],
            '/leads/list'                 => [$leadController, 'list'],
            '/leads/pipeline'             => [$leadController, 'pipeline'],
            '/leads/history'             => [$leadController, 'history'],
            '/dashboard/stats'           => [$dashboardController, 'stats'],
            '/technicians/list'           => [$technicianController, 'list'],
            '/schedule/today'             => [$scheduleController, 'today'],
            '/schedule/calendar'         => [$scheduleController, 'calendar'],
            '/billing/invoice'            => [$billingController, 'getInvoice'],
            '/billing/list-invoices'     => [$billingController, 'listInvoices'],
            '/inventory/list'             => [$inventoryController, 'list'],
            '/inventory/low-stock'       => [$inventoryController, 'lowStock'],
            '/inventory/stock-logs'     => [$inventoryController, 'stockLogs'],
            '/inventory/list-suppliers'   => [$inventoryController, 'listSuppliers'],
            '/inventory/list-purchases'   => [$inventoryController, 'listPurchases'],
            '/staff/attendance-summary'  => [$staffController, 'attendanceSummary'],
            '/staff/salary-slips'       => [$staffController, 'listSalarySlips'],
            '/staff/list-employees'      => [$staffController, 'listEmployees'],
            '/reports/client-report'     => [$reportsController, 'clientReport'],
            '/reports/leads-report'      => [$reportsController, 'leadsReport'],
            '/reports/inventory-report'  => [$reportsController, 'inventoryReport'],
            '/reports/payments-report'   => [$reportsController, 'paymentsReport'],
            '/reports/business-summary'  => [$reportsController, 'businessSummary'],
        ],
    ];

    if (isset($routes[$method][$path])) {
        call_user_func($routes[$method][$path]);
        return;
    }

    Response::notFound("No route found for {$method} {$path}");
}
