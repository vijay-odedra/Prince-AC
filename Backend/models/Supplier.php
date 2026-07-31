<?php
/**
 * Supplier Model — manages supplier records and contact details
 */

require_once __DIR__ . '/../config/db.php';

class Supplier
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    public function create(array $data): int
    {
        $stmt = $this->db->prepare(
            'INSERT INTO suppliers (supplier_name, phone, email, company_name, gstin, address)
             VALUES (:supplier_name, :phone, :email, :company_name, :gstin, :address)'
        );
        $stmt->execute([
            'supplier_name' => $data['supplier_name'],
            'phone'         => $data['phone'] ?? null,
            'email'         => $data['email'] ?? null,
            'company_name'  => $data['company_name'] ?? null,
            'gstin'         => $data['gstin'] ?? null,
            'address'       => $data['address'] ?? null,
        ]);
        return (int)$this->db->lastInsertId();
    }

    public function listAll(): array
    {
        $stmt = $this->db->query(
            'SELECT s.*, 
                    COALESCE(COUNT(p.id), 0) AS total_purchases,
                    COALESCE(SUM(p.total_amount), 0) AS total_spent
             FROM suppliers s
             LEFT JOIN purchases p ON p.supplier_id = s.id
             GROUP BY s.id
             ORDER BY s.supplier_name ASC'
        );
        return $stmt->fetchAll();
    }

    public function findById(int $id): ?array
    {
        $stmt = $this->db->prepare('SELECT * FROM suppliers WHERE id = :id LIMIT 1');
        $stmt->execute(['id' => $id]);
        $supplier = $stmt->fetch();
        return $supplier ?: null;
    }
}
