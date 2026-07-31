<?php
/**
 * InventoryItem Model — stock management + low-stock alerts
 */

require_once __DIR__ . '/../config/db.php';

class InventoryItem
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    public function create(array $data): int
    {
        $stmt = $this->db->prepare(
            'INSERT INTO inventory_items (item_name, item_category, unit, current_stock, low_stock_threshold, unit_price)
             VALUES (:item_name, :item_category, :unit, :current_stock, :low_stock_threshold, :unit_price)'
        );
        $stmt->execute([
            'item_name'            => $data['item_name'],
            'item_category'        => $data['item_category'] ?? null,
            'unit'                 => $data['unit'] ?? 'pcs',
            'current_stock'        => $data['current_stock'] ?? 0,
            'low_stock_threshold'  => $data['low_stock_threshold'] ?? 5,
            'unit_price'           => $data['unit_price'] ?? 0,
        ]);
        return (int)$this->db->lastInsertId();
    }

    public function findById(int $id): ?array
    {
        $stmt = $this->db->prepare('SELECT * FROM inventory_items WHERE id = :id LIMIT 1');
        $stmt->execute(['id' => $id]);
        $item = $stmt->fetch();
        return $item ?: null;
    }

    public function listAll(): array
    {
        $stmt = $this->db->query('SELECT * FROM inventory_items ORDER BY item_name ASC');
        return $stmt->fetchAll();
    }

    /**
     * Items at or below their low_stock_threshold — the low-stock alert list.
     */
    public function getLowStockItems(): array
    {
        $stmt = $this->db->query(
            'SELECT * FROM inventory_items WHERE current_stock <= low_stock_threshold ORDER BY current_stock ASC'
        );
        return $stmt->fetchAll();
    }

    /**
     * Add stock (stock_in) and log the change.
     */
    public function stockIn(int $itemId, float $quantity, ?string $reason, ?int $recordedBy): array
    {
        $this->db->beginTransaction();

        try {
            $stmt = $this->db->prepare(
                'UPDATE inventory_items SET current_stock = current_stock + :qty WHERE id = :id'
            );
            $stmt->execute(['qty' => $quantity, 'id' => $itemId]);

            $logStmt = $this->db->prepare(
                'INSERT INTO stock_logs (item_id, change_type, quantity, reason, recorded_by)
                 VALUES (:item_id, "stock_in", :quantity, :reason, :recorded_by)'
            );
            $logStmt->execute([
                'item_id'     => $itemId,
                'quantity'    => $quantity,
                'reason'      => $reason,
                'recorded_by' => $recordedBy,
            ]);

            $this->db->commit();
            return $this->findById($itemId);
        } catch (Exception $e) {
            $this->db->rollBack();
            throw $e;
        }
    }

    /**
     * Remove stock (stock_out) and log the change.
     * Throws an exception if there isn't enough stock available.
     */
    public function stockOut(int $itemId, float $quantity, ?string $reason, ?int $recordedBy): array
    {
        $this->db->beginTransaction();

        try {
            $item = $this->findById($itemId);
            if (!$item) {
                throw new Exception('Inventory item not found');
            }

            if ((float)$item['current_stock'] < $quantity) {
                throw new Exception('Insufficient stock available. Current stock: ' . $item['current_stock']);
            }

            $stmt = $this->db->prepare(
                'UPDATE inventory_items SET current_stock = current_stock - :qty WHERE id = :id'
            );
            $stmt->execute(['qty' => $quantity, 'id' => $itemId]);

            $logStmt = $this->db->prepare(
                'INSERT INTO stock_logs (item_id, change_type, quantity, reason, recorded_by)
                 VALUES (:item_id, "stock_out", :quantity, :reason, :recorded_by)'
            );
            $logStmt->execute([
                'item_id'     => $itemId,
                'quantity'    => $quantity,
                'reason'      => $reason,
                'recorded_by' => $recordedBy,
            ]);

            $this->db->commit();
            return $this->findById($itemId);
        } catch (Exception $e) {
            $this->db->rollBack();
            throw $e;
        }
    }

    public function getStockLogs(int $itemId): array
    {
        $stmt = $this->db->prepare(
            'SELECT sl.*, a.full_name AS recorded_by_name
             FROM stock_logs sl
             LEFT JOIN admins a ON a.id = sl.recorded_by
             WHERE sl.item_id = :item_id
             ORDER BY sl.created_at DESC'
        );
        $stmt->execute(['item_id' => $itemId]);
        return $stmt->fetchAll();
    }
}
