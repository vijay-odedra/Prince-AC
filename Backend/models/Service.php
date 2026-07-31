<?php
/**
 * Service Model — services offered (VRF, Ductable, Package, HVAC Testing, etc.)
 * Used to populate the booking form's dynamic multi-select dropdown.
 */

require_once __DIR__ . '/../config/db.php';

class Service
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    public function getAllActive(): array
    {
        $stmt = $this->db->query(
            'SELECT id, name, description, icon_key FROM services WHERE is_active = 1 ORDER BY name ASC'
        );
        return $stmt->fetchAll();
    }

    public function findById(int $id): ?array
    {
        $stmt = $this->db->prepare('SELECT * FROM services WHERE id = :id LIMIT 1');
        $stmt->execute(['id' => $id]);
        $service = $stmt->fetch();
        return $service ?: null;
    }

    /**
     * Validate that all given service IDs exist and are active.
     * Returns the valid IDs found (used by BookingController to filter bad input).
     */
    public function validateIds(array $ids): array
    {
        if (empty($ids)) {
            return [];
        }

        $placeholders = implode(',', array_fill(0, count($ids), '?'));
        $stmt = $this->db->prepare(
            "SELECT id FROM services WHERE id IN ($placeholders) AND is_active = 1"
        );
        $stmt->execute($ids);
        return array_column($stmt->fetchAll(), 'id');
    }

    /**
     * Get comma-separated service names for a given list of IDs
     * (used to store a readable service_type string on the lead record)
     */
    public function getNamesByIds(array $ids): string
    {
        if (empty($ids)) {
            return '';
        }

        $placeholders = implode(',', array_fill(0, count($ids), '?'));
        $stmt = $this->db->prepare(
            "SELECT name FROM services WHERE id IN ($placeholders)"
        );
        $stmt->execute($ids);
        return implode(', ', array_column($stmt->fetchAll(), 'name'));
    }
}
