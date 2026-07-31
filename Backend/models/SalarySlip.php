<?php
/**
 * SalarySlip Model — monthly salary slip generation based on attendance & payroll status
 */

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/Attendance.php';

class SalarySlip
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    private function generateSlipNumber(int $month, int $year): string
    {
        $stmt = $this->db->prepare("SELECT COUNT(*) as cnt FROM salary_slips WHERE slip_month = :m AND slip_year = :y");
        $stmt->execute(['m' => $month, 'y' => $year]);
        $count = (int)$stmt->fetch()['cnt'];
        $next = $count + 1;

        return sprintf('SLIP-%04d-%02d-%03d', $year, $month, $next);
    }

    public function generate(array $data): array
    {
        $attendanceModel = new Attendance();
        $summary = $attendanceModel->getMonthlySummary(
            (int)$data['admin_id'],
            (int)$data['slip_month'],
            (int)$data['slip_year']
        );

        $daysPresent = (int)$summary['present'];
        $daysHalf = (int)$summary['half_day'];
        $daysAbsent = (int)$summary['absent'];

        $basicSalary = (float)$data['basic_salary'];
        $allowances = (float)($data['allowances'] ?? 0);
        $bonus = (float)($data['bonus'] ?? 0);
        $advanceDeduction = (float)($data['advance_deduction'] ?? 0);
        $otherDeductions = (float)($data['deductions'] ?? 0);

        $totalDeductions = round($advanceDeduction + $otherDeductions, 2);
        $grossSalary = round($basicSalary + $allowances + $bonus, 2);
        $netPay = max(0.0, round($grossSalary - $totalDeductions, 2));

        $paymentStatus = $data['payment_status'] ?? 'pending';
        $amountPaid = (float)($data['amount_paid'] ?? ($paymentStatus === 'paid' ? $netPay : 0.0));
        $amountDue = max(0.0, round($netPay - $amountPaid, 2));

        if ($amountDue <= 0 && $netPay > 0) {
            $paymentStatus = 'paid';
        } elseif ($amountPaid > 0) {
            $paymentStatus = 'partially_paid';
        } else {
            $paymentStatus = 'pending';
        }

        $existing = $this->findByAdminAndMonth((int)$data['admin_id'], (int)$data['slip_month'], (int)$data['slip_year']);
        $slipNumber = $existing['slip_number'] ?? $this->generateSlipNumber((int)$data['slip_month'], (int)$data['slip_year']);

        $stmt = $this->db->prepare(
            'INSERT INTO salary_slips
                (slip_number, admin_id, slip_month, slip_year, basic_salary, allowances, bonus, deductions, advance_deduction, gross_salary, net_pay, days_present, days_absent, days_half, amount_paid, amount_due, payment_status, payment_method, notes, generated_by)
             VALUES
                (:slip_num, :admin_id, :slip_month, :slip_year, :basic_salary, :allowances, :bonus, :deductions, :adv_ded, :gross, :net_pay, :days_present, :days_absent, :days_half, :paid, :due, :p_status, :p_method, :notes, :generated_by)
             ON DUPLICATE KEY UPDATE
                basic_salary = VALUES(basic_salary),
                allowances = VALUES(allowances),
                bonus = VALUES(bonus),
                deductions = VALUES(deductions),
                advance_deduction = VALUES(advance_deduction),
                gross_salary = VALUES(gross_salary),
                net_pay = VALUES(net_pay),
                days_present = VALUES(days_present),
                days_absent = VALUES(days_absent),
                days_half = VALUES(days_half),
                amount_paid = VALUES(amount_paid),
                amount_due = VALUES(amount_due),
                payment_status = VALUES(payment_status),
                payment_method = VALUES(payment_method),
                notes = VALUES(notes),
                generated_by = VALUES(generated_by)'
        );

        $stmt->execute([
            'slip_num'       => $slipNumber,
            'admin_id'       => $data['admin_id'],
            'slip_month'     => $data['slip_month'],
            'slip_year'      => $data['slip_year'],
            'basic_salary'   => $basicSalary,
            'allowances'     => $allowances,
            'bonus'          => $bonus,
            'deductions'     => $otherDeductions,
            'adv_ded'        => $advanceDeduction,
            'gross'          => $grossSalary,
            'net_pay'        => $netPay,
            'days_present'   => $daysPresent,
            'days_absent'    => $daysAbsent,
            'days_half'      => $daysHalf,
            'paid'           => $amountPaid,
            'due'            => $amountDue,
            'p_status'       => $paymentStatus,
            'p_method'       => $data['payment_method'] ?? 'bank_transfer',
            'notes'          => $data['notes'] ?? null,
            'generated_by'   => $data['generated_by'] ?? null,
        ]);

        return $this->findByAdminAndMonth((int)$data['admin_id'], (int)$data['slip_month'], (int)$data['slip_year']);
    }

    public function recordPayment(int $slipId, float $amount, string $method, ?string $notes): ?array
    {
        $stmt = $this->db->prepare('SELECT * FROM salary_slips WHERE id = :id LIMIT 1');
        $stmt->execute(['id' => $slipId]);
        $slip = $stmt->fetch();

        if (!$slip) return null;

        $newPaid = round((float)$slip['amount_paid'] + $amount, 2);
        $newDue = max(0.0, round((float)$slip['net_pay'] - $newPaid, 2));

        if ($newDue <= 0) {
            $status = 'paid';
        } elseif ($newPaid > 0) {
            $status = 'partially_paid';
        } else {
            $status = 'pending';
        }

        $updStmt = $this->db->prepare(
            'UPDATE salary_slips
             SET amount_paid = :paid, amount_due = :due, payment_status = :status, payment_method = :method, payment_date = CURDATE(), notes = :notes
             WHERE id = :id'
        );

        $updStmt->execute([
            'paid'   => $newPaid,
            'due'    => $newDue,
            'status' => $status,
            'method' => $method,
            'notes'  => $notes,
            'id'     => $slipId
        ]);

        return $this->findById($slipId);
    }

    public function findById(int $id): ?array
    {
        $stmt = $this->db->prepare(
            'SELECT s.*, a.full_name, a.role, a.designation, a.email_address AS email, COALESCE(a.phone_number, a.phone) AS phone
             FROM salary_slips s
             JOIN admins a ON a.id = s.admin_id
             WHERE s.id = :id LIMIT 1'
        );
        $stmt->execute(['id' => $id]);
        $slip = $stmt->fetch();
        return $slip ?: null;
    }

    public function findByAdminAndMonth(int $adminId, int $month, int $year): ?array
    {
        $stmt = $this->db->prepare(
            'SELECT s.*, a.full_name, a.role, a.designation, a.email_address AS email, COALESCE(a.phone_number, a.phone) AS phone
             FROM salary_slips s
             JOIN admins a ON a.id = s.admin_id
             WHERE s.admin_id = :admin_id AND s.slip_month = :month AND s.slip_year = :year
             LIMIT 1'
        );
        $stmt->execute(['admin_id' => $adminId, 'month' => $month, 'year' => $year]);
        $slip = $stmt->fetch();
        return $slip ?: null;
    }

    public function listForAdmin(int $adminId): array
    {
        $stmt = $this->db->prepare(
            'SELECT s.*, a.full_name, a.role, a.designation FROM salary_slips s
             JOIN admins a ON a.id = s.admin_id
             WHERE s.admin_id = :admin_id ORDER BY s.slip_year DESC, s.slip_month DESC'
        );
        $stmt->execute(['admin_id' => $adminId]);
        return $stmt->fetchAll();
    }
}
