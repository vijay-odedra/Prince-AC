<?php
/**
 * ScheduleController — Today's Schedule + Visit Calendar
 */

require_once __DIR__ . '/../models/Visit.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';

class ScheduleController
{
    /**
     * GET /api/schedule/today
     * All visits scheduled for today, across all technicians.
     */
    public function today(): void
    {
        AuthMiddleware::requireRole(['admin', 'office_staff', 'technician']);

        $visitModel = new Visit();
        Response::success("Today's schedule retrieved", $visitModel->getTodaySchedule());
    }

    /**
     * GET /api/schedule/calendar?year=2026&month=8
     * Month-wise visit calendar. Defaults to current month if not specified.
     */
    public function calendar(): void
    {
        AuthMiddleware::requireRole(['admin', 'office_staff', 'technician']);

        $year = isset($_GET['year']) ? (int)$_GET['year'] : (int)date('Y');
        $month = isset($_GET['month']) ? (int)$_GET['month'] : (int)date('n');

        if ($month < 1 || $month > 12) {
            Response::error('Month must be between 1 and 12', 422);
        }

        $visitModel = new Visit();
        Response::success('Visit calendar retrieved', [
            'year'   => $year,
            'month'  => $month,
            'visits' => $visitModel->getByMonth($year, $month),
        ]);
    }

    /**
     * POST /api/schedule/update-status
     * Body: { visit_id, visit_status }
     * visit_status: scheduled, in_progress, completed, cancelled, rescheduled
     */
    public function updateStatus(): void
    {
        AuthMiddleware::requireRole(['admin', 'office_staff', 'technician']);

        $data = json_decode(file_get_contents('php://input'), true) ?? [];

        require_once __DIR__ . '/../utils/Validator.php';
        $validator = new Validator();
        $validator->required($data, ['visit_id', 'visit_status'])
            ->inList($data, 'visit_status', ['scheduled', 'in_progress', 'completed', 'cancelled', 'rescheduled']);

        if ($validator->fails()) {
            Response::error($validator->firstError(), 422);
        }

        $visitModel = new Visit();
        $visit = $visitModel->findById((int)$data['visit_id']);

        if (!$visit) {
            Response::notFound('Visit not found');
        }

        $visitModel->updateStatus((int)$data['visit_id'], $data['visit_status']);

        Response::success('Visit status updated to "' . $data['visit_status'] . '"');
    }
}
