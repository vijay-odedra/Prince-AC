<?php
/**
 * Booking Model — handles the "Express Booking Details" form submissions
 */

require_once __DIR__ . '/../config/db.php';

class Booking
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    /**
     * Create a booking + link its selected services in one transaction.
     * Returns the new booking ID.
     */
    public function create(array $data, array $serviceIds): int
    {
        $this->db->beginTransaction();

        try {
            $stmt = $this->db->prepare(
                'INSERT INTO bookings
                    (user_id, full_name, email_address, phone_number, service_location_address,
                     dispatch_mode, preferred_time_slot, select_date, select_time_slot,
                     message_requirements, booking_status)
                 VALUES
                    (:user_id, :full_name, :email_address, :phone_number, :service_location_address,
                     :dispatch_mode, :preferred_time_slot, :select_date, :select_time_slot,
                     :message_requirements, "pending")'
            );

            $stmt->execute([
                'user_id'                   => $data['user_id'] ?? null,
                'full_name'                 => $data['full_name'],
                'email_address'             => $data['email_address'],
                'phone_number'              => $data['phone_number'],
                'service_location_address'  => $data['service_location_address'],
                'dispatch_mode'             => $data['dispatch_mode'],
                'preferred_time_slot'       => $data['preferred_time_slot'],
                'select_date'               => $data['select_date'],
                'select_time_slot'          => $data['select_time_slot'],
                'message_requirements'      => $data['message_requirements'] ?? null,
            ]);

            $bookingId = (int)$this->db->lastInsertId();

            if (!empty($serviceIds)) {
                $serviceStmt = $this->db->prepare(
                    'INSERT INTO booking_services (booking_id, service_id) VALUES (:booking_id, :service_id)'
                );
                foreach ($serviceIds as $serviceId) {
                    $serviceStmt->execute(['booking_id' => $bookingId, 'service_id' => $serviceId]);
                }
            }

            $this->db->commit();
            return $bookingId;
        } catch (Exception $e) {
            $this->db->rollBack();
            throw $e;
        }
    }

    public function findById(int $id): ?array
    {
        $stmt = $this->db->prepare('SELECT * FROM bookings WHERE id = :id LIMIT 1');
        $stmt->execute(['id' => $id]);
        $booking = $stmt->fetch();
        return $booking ?: null;
    }

    /**
     * Count today's bookings (for CRM dashboard, used in a later phase)
     */
    public function countToday(): int
    {
        $stmt = $this->db->query(
            "SELECT COUNT(*) as cnt FROM bookings WHERE DATE(created_at) = CURDATE()"
        );
        $result = $stmt->fetch();
        return (int)($result['cnt'] ?? 0);
    }
}
