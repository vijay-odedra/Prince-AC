<?php
/**
 * DashboardController — the "single screen that sells the whole product"
 * Aggregates: today's bookings, today's revenue, monthly revenue, new leads,
 * pending follow-ups, available technicians, due payments.
 */

require_once __DIR__ . '/../models/Booking.php';
require_once __DIR__ . '/../models/Lead.php';
require_once __DIR__ . '/../models/Technician.php';
require_once __DIR__ . '/../models/Invoice.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';

class DashboardController
{
    /**
     * GET /api/dashboard/stats
     * Requires admin/office_staff auth.
     */
    public function stats(): void
    {
        AuthMiddleware::requireRole(['admin', 'office_staff']);

        $bookingModel    = new Booking();
        $leadModel       = new Lead();
        $technicianModel = new Technician();
        $invoiceModel    = new Invoice();

        Response::success('Dashboard stats retrieved', [
            'todays_bookings'        => $bookingModel->countToday(),
            'todays_revenue'         => $invoiceModel->getTodayRevenue(),
            'monthly_revenue'        => $invoiceModel->getMonthlyRevenue(),
            'new_leads'              => $leadModel->countNew(),
            'pending_follow_ups'     => $leadModel->countPendingFollowUps(),
            'available_technicians'  => $technicianModel->countAvailable(),
            'due_payments'           => $invoiceModel->getTotalDuePayments(),
        ]);
    }
}
