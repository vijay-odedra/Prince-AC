<?php
/**
 * TechnicianController — technician roster + assignment to bookings/leads.
 * This is the operational heart of the CRM ("where the client will spend
 * the most real time").
 */

require_once __DIR__ . '/../models/Technician.php';
require_once __DIR__ . '/../models/Visit.php';
require_once __DIR__ . '/../models/Booking.php';
require_once __DIR__ . '/../models/Lead.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Validator.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';

class TechnicianController
{
    /**
     * POST /api/technicians/create
     * Admin only. Creates a login account (role=technician) + technician profile.
     */
    public function create(): void
    {
        AuthMiddleware::requireRole(['admin']);

        $data = json_decode(file_get_contents('php://input'), true) ?? [];

        $validator = new Validator();
        $validator->required($data, ['full_name', 'email_address', 'password'])
            ->email($data, 'email_address')
            ->minLength($data, 'password', 6);

        if (isset($data['phone_number']) && $data['phone_number'] !== '') {
            $validator->phone($data, 'phone_number');
        }

        if ($validator->fails()) {
            Response::error($validator->firstError(), 422);
        }

        require_once __DIR__ . '/../models/Admin.php';
        $adminModel = new Admin();

        if ($adminModel->findByEmail($data['email_address'])) {
            Response::error('An account with this email already exists', 409);
        }

        $technicianModel = new Technician();
        $technicianId = $technicianModel->create([
            'full_name'      => Validator::clean($data['full_name']),
            'email_address'  => Validator::clean($data['email_address']),
            'phone_number'   => isset($data['phone_number']) ? Validator::clean($data['phone_number']) : null,
            'password_hash'  => password_hash($data['password'], PASSWORD_BCRYPT),
            'specialization' => isset($data['specialization']) ? Validator::clean($data['specialization']) : null,
        ]);

        Response::success('Technician account created successfully', ['technician_id' => $technicianId], 201);
    }

    /**
     * GET /api/technicians/list
     * Requires admin/office_staff auth. All technicians with availability status.
     */
    public function list(): void
    {
        AuthMiddleware::requireRole(['admin', 'office_staff']);

        $technicianModel = new Technician();
        Response::success('Technicians retrieved', $technicianModel->getAll());
    }

    /**
     * POST /api/technicians/assign
     * Body: { technician_id, visit_date, visit_time_slot, booking_id? OR lead_id?, address?, notes? }
     * Assigns a technician to a booking or lead and creates a scheduled visit.
     */
    public function assign(): void
    {
        AuthMiddleware::requireRole(['admin', 'office_staff']);

        $data = json_decode(file_get_contents('php://input'), true) ?? [];

        $validator = new Validator();
        $validator->required($data, ['technician_id', 'visit_date', 'visit_time_slot'])
            ->date($data, 'visit_date');

        if (empty($data['booking_id']) && empty($data['lead_id'])) {
            Response::error('Either booking_id or lead_id is required', 422);
        }

        if ($validator->fails()) {
            Response::error($validator->firstError(), 422);
        }

        $technicianModel = new Technician();
        $technician = $technicianModel->findById((int)$data['technician_id']);

        if (!$technician) {
            Response::notFound('Technician not found');
        }

        $visitModel = new Visit();

        // Basic double-booking guard
        if ($visitModel->hasConflict((int)$technician['admin_id'], $data['visit_date'], $data['visit_time_slot'])) {
            Response::error('This technician already has a visit scheduled at that date and time slot', 409);
        }

        $address = $data['address'] ?? null;

        // Pull address from the booking automatically if not explicitly provided
        if (!$address && !empty($data['booking_id'])) {
            $bookingModel = new Booking();
            $booking = $bookingModel->findById((int)$data['booking_id']);
            $address = $booking['service_location_address'] ?? null;
        }

        $visitId = $visitModel->create([
            'booking_id'      => !empty($data['booking_id']) ? (int)$data['booking_id'] : null,
            'lead_id'         => !empty($data['lead_id']) ? (int)$data['lead_id'] : null,
            'technician_id'   => (int)$technician['admin_id'], // visits.technician_id references admins.id
            'visit_date'      => $data['visit_date'],
            'visit_time_slot' => Validator::clean($data['visit_time_slot']),
            'address'         => $address,
            'notes'           => isset($data['notes']) ? Validator::clean($data['notes']) : null,
        ]);

        // Mark technician as on_visit (still counted as "assigned", not available for new jobs at that slot)
        $technicianModel->updateStatus((int)$technician['technician_id'], 'on_visit', false);

        // Update booking status if this assignment came from a booking
        if (!empty($data['booking_id'])) {
            require_once __DIR__ . '/../config/db.php';
            $db = Database::getConnection();
            $stmt = $db->prepare("UPDATE bookings SET booking_status = 'technician_assigned' WHERE id = :id");
            $stmt->execute(['id' => (int)$data['booking_id']]);
        }

        Response::success('Technician assigned and visit scheduled', ['visit_id' => $visitId], 201);
    }

    /**
     * POST /api/technicians/set-availability
     * Body: { technician_id, is_available, current_status }
     * Lets a technician/admin mark availability back to true after finishing a visit.
     */
    public function setAvailability(): void
    {
        AuthMiddleware::requireRole(['admin', 'office_staff', 'technician']);

        $data = json_decode(file_get_contents('php://input'), true) ?? [];

        $validator = new Validator();
        $validator->required($data, ['technician_id', 'current_status'])
            ->inList($data, 'current_status', ['available', 'on_visit', 'off_duty']);

        if ($validator->fails()) {
            Response::error($validator->firstError(), 422);
        }

        $technicianModel = new Technician();
        $isAvailable = $data['current_status'] === 'available';

        $technicianModel->updateStatus((int)$data['technician_id'], $data['current_status'], $isAvailable);

        Response::success('Technician availability updated');
    }
}
