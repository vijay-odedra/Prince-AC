<?php
/**
 * Attendance Model — staff attendance marking + monthly summary
 */

require_once __DIR__ . '/../config/db.php';

class Attendance
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    /**
     * Mark (or update) attendance for a staff member on a given date.
     */
    public function mark(array $data): void
    {
        $stmt = $this->db->prepare(
            'INSERT INTO attendance (admin_id, attendance_date, status, check_in_time, check_out_time, notes, marked_by)
             VALUES (:admin_id, :attendance_date, :status, :check_in_time, :check_out_time, :notes, :marked_by)
             ON DUPLICATE KEY UPDATE
                status = VALUES(status),
                check_in_time = VALUES(check_in_time),
                check_out_time = VALUES(check_out_time),
                notes = VALUES(notes),
                marked_by = VALUES(marked_by)'
        );

        $stmt->execute([
            'admin_id'        => $data['admin_id'],
            'attendance_date' => $data['attendance_date'],
            'status'          => $data['status'],
            'check_in_time'   => $data['check_in_time'] ?? null,
            'check_out_time'  => $data['check_out_time'] ?? null,
            'notes'           => $data['notes'] ?? null,
            'marked_by'       => $data['marked_by'] ?? null,
        ]);
    }

    /**
     * Monthly attendance summary for one staff member: counts by status.
     */
    public function getMonthlySummary(int $adminId, int $month, int $year): array
    {
        $stmt = $this->db->prepare(
            'SELECT status, COUNT(*) as cnt 
             FROM attendance
             WHERE admin_id = :admin_id AND MONTH(attendance_date) = :month AND YEAR(attendance_date) = :year
             GROUP BY status'
        );
        $stmt->execute(['admin_id' => $adminId, 'month' => $month, 'year' => $year]);
        $rows = $stmt->fetchAll();

        $summary = [
            'present'  => 0,
            'absent'   => 0,
            'half_day' => 0,
            'on_leave' => 0,
        ];

        foreach ($rows as $row) {
            $summary[$row['status']] = (int)$row['cnt'];
        }

        return $summary;
    }

    /**
     * Full attendance records for one staff member in a given month.
     */
    public function getMonthlyRecords(int $adminId, int $month, int $year): array
    {
        $stmt = $this->db->prepare(
            'SELECT * FROM attendance
             WHERE admin_id = :admin_id AND MONTH(attendance_date) = :month AND YEAR(attendance_date) = :year
             ORDER BY attendance_date ASC'
        );
        $stmt->execute(['admin_id' => $adminId, 'month' => $month, 'year' => $year]);
        return $stmt->fetchAll();
    }
}
