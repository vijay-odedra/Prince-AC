<?php
/**
 * Visit Model — technician assignments / schedule / visit calendar
 */

require_once __DIR__ . '/../config/db.php';

class Visit
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    public function create(array $data): int
    {
        $stmt = $this->db->prepare(
            'INSERT INTO visits
                (booking_id, lead_id, technician_id, visit_date, visit_time_slot, visit_status, address, notes)
             VALUES
                (:booking_id, :lead_id, :technician_id, :visit_date, :visit_time_slot, "scheduled", :address, :notes)'
        );

        $stmt->execute([
            'booking_id'      => $data['booking_id'] ?? null,
            'lead_id'         => $data['lead_id'] ?? null,
            'technician_id'   => $data['technician_id'],
            'visit_date'      => $data['visit_date'],
            'visit_time_slot' => $data['visit_time_slot'],
            'address'         => $data['address'] ?? null,
            'notes'           => $data['notes'] ?? null,
        ]);

        return (int)$this->db->lastInsertId();
    }

    /**
     * Today's schedule — all visits scheduled for today, across all technicians.
     */
    public function getTodaySchedule(): array
    {
        $stmt = $this->db->query(
            "SELECT v.*, a.full_name AS technician_name, a.phone_number AS technician_phone
             FROM visits v
             JOIN admins a ON a.id = v.technician_id
             WHERE v.visit_date = CURDATE()
             ORDER BY v.visit_time_slot ASC"
        );
        return $stmt->fetchAll();
    }

    /**
     * Visit calendar — all visits within a given month/year.
     */
    public function getByMonth(int $year, int $month): array
    {
        $stmt = $this->db->prepare(
            "SELECT v.*, a.full_name AS technician_name
             FROM visits v
             JOIN admins a ON a.id = v.technician_id
             WHERE YEAR(v.visit_date) = :year AND MONTH(v.visit_date) = :month
             ORDER BY v.visit_date ASC, v.visit_time_slot ASC"
        );
        $stmt->execute(['year' => $year, 'month' => $month]);
        return $stmt->fetchAll();
    }

    public function findById(int $id): ?array
    {
        $stmt = $this->db->prepare('SELECT * FROM visits WHERE id = :id LIMIT 1');
        $stmt->execute(['id' => $id]);
        $visit = $stmt->fetch();
        return $visit ?: null;
    }

    public function updateStatus(int $visitId, string $status): void
    {
        $stmt = $this->db->prepare('UPDATE visits SET visit_status = :status WHERE id = :id');
        $stmt->execute(['status' => $status, 'id' => $visitId]);
    }

    /**
     * Check if a technician already has a visit at the same date + time slot
     * (basic double-booking guard)
     */
    public function hasConflict(int $technicianId, string $visitDate, string $visitTimeSlot): bool
    {
        $stmt = $this->db->prepare(
            "SELECT COUNT(*) as cnt FROM visits
             WHERE technician_id = :technician_id AND visit_date = :visit_date
             AND visit_time_slot = :visit_time_slot AND visit_status NOT IN ('cancelled')"
        );
        $stmt->execute([
            'technician_id'   => $technicianId,
            'visit_date'      => $visitDate,
            'visit_time_slot' => $visitTimeSlot,
        ]);
        $result = $stmt->fetch();
        return (int)($result['cnt'] ?? 0) > 0;
    }
}
