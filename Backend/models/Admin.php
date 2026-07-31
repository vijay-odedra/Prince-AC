<?php
/**
 * Admin Model — represents admin, office_staff, and technician accounts
 */

require_once __DIR__ . '/../config/db.php';

class Admin
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    public function findByEmail(string $email): ?array
    {
        $stmt = $this->db->prepare('SELECT * FROM admins WHERE email_address = :email AND is_active = 1 LIMIT 1');
        $stmt->execute(['email' => $email]);
        $admin = $stmt->fetch();
        return $admin ?: null;
    }

    public function findById(int $id): ?array
    {
        $stmt = $this->db->prepare('SELECT * FROM admins WHERE id = :id LIMIT 1');
        $stmt->execute(['id' => $id]);
        $admin = $stmt->fetch();
        return $admin ?: null;
    }

    public function create(array $data): int
    {
        $stmt = $this->db->prepare(
            'INSERT INTO admins (full_name, email_address, phone_number, password_hash, role)
             VALUES (:full_name, :email_address, :phone_number, :password_hash, :role)'
        );
        $stmt->execute([
            'full_name'     => $data['full_name'],
            'email_address' => $data['email_address'],
            'phone_number'  => $data['phone_number'] ?? null,
            'password_hash' => $data['password_hash'],
            'role'          => $data['role'] ?? 'office_staff',
        ]);
        return (int)$this->db->lastInsertId();
    }

    public function setResetToken(int $adminId, string $token, string $expiresAt): void
    {
        $stmt = $this->db->prepare(
            'UPDATE admins SET reset_token = :token, reset_token_expires_at = :expires WHERE id = :id'
        );
        $stmt->execute(['token' => $token, 'expires' => $expiresAt, 'id' => $adminId]);
    }

    public function findByResetToken(string $token): ?array
    {
        $stmt = $this->db->prepare(
            'SELECT * FROM admins WHERE reset_token = :token AND reset_token_expires_at > NOW() LIMIT 1'
        );
        $stmt->execute(['token' => $token]);
        $admin = $stmt->fetch();
        return $admin ?: null;
    }

    public function updatePassword(int $adminId, string $passwordHash): void
    {
        $stmt = $this->db->prepare(
            'UPDATE admins SET password_hash = :hash, reset_token = NULL, reset_token_expires_at = NULL WHERE id = :id'
        );
        $stmt->execute(['hash' => $passwordHash, 'id' => $adminId]);
    }

    /**
     * Count technicians currently available (for CRM dashboard, used in later phase)
     */
    public function countAvailableTechnicians(): int
    {
        $stmt = $this->db->query(
            "SELECT COUNT(*) as cnt FROM admins a
             JOIN technicians t ON t.admin_id = a.id
             WHERE a.role = 'technician' AND a.is_active = 1 AND t.is_available = 1"
        );
        $result = $stmt->fetch();
        return (int)($result['cnt'] ?? 0);
    }
}
