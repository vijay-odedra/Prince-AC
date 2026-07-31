<?php
/**
 * Purchase Model — Purchase orders, stock auto-increment, and supplier payments
 */

require_once __DIR__ . '/../config/db.php';

class Purchase
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    private function generatePurchaseNumber(): string
    {
        $year = date('Y');
        $stmt = $this->db->prepare("SELECT COUNT(*) as cnt FROM purchases WHERE purchase_number LIKE :pattern");
        $stmt->execute(['pattern' => "PO-{$year}-%"]);
        $count = (int)$stmt->fetch()['cnt'];
        $next = $count + 1;

        return sprintf('PO-%s-%06d', $year, $next);
    }

    public function createPurchase(array $data, array $items, ?int $createdBy): array
    {
        $this->db->beginTransaction();

        try {
            $supplierId = (int)$data['supplier_id'];
            $paymentStatus = $data['payment_status'] ?? 'pending';
            $paymentMethod = $data['payment_method'] ?? 'bank_transfer';
            $purchaseDate = $data['purchase_date'] ?? date('Y-m-d');
            $notes = $data['notes'] ?? null;

            $totalAmount = 0.0;
            $processedItems = [];

            foreach ($items as $item) {
                $qty = (float)$item['quantity'];
                $pPrice = (float)$item['purchase_price'];
                $sPrice = (float)($item['selling_price'] ?? $pPrice);
                $minStock = (float)($item['min_stock_level'] ?? 5.0);
                $lineTotal = round($qty * $pPrice, 2);
                $totalAmount += $lineTotal;

                $itemName = trim($item['item_name']);
                $category = $item['category'] ?? 'Spare Parts';
                $unit = $item['unit'] ?? 'pcs';

                // Check if spare part exists in inventory_items
                $checkStmt = $this->db->prepare('SELECT id, current_stock FROM inventory_items WHERE LOWER(item_name) = LOWER(:name) LIMIT 1');
                $checkStmt->execute(['name' => $itemName]);
                $existing = $checkStmt->fetch();

                if ($existing) {
                    $itemId = (int)$existing['id'];
                    $updStmt = $this->db->prepare(
                        'UPDATE inventory_items 
                         SET current_stock = current_stock + :qty,
                             purchase_price = :p_price,
                             selling_price = :s_price,
                             unit_price = :u_price,
                             low_stock_threshold = :min_stock,
                             unit = :unit
                         WHERE id = :id'
                    );
                    $updStmt->execute([
                        'qty'       => $qty,
                        'p_price'   => $pPrice,
                        's_price'   => $sPrice,
                        'u_price'   => $sPrice,
                        'min_stock' => $minStock,
                        'unit'      => $unit,
                        'id'        => $itemId,
                    ]);
                } else {
                    $insStmt = $this->db->prepare(
                        'INSERT INTO inventory_items (item_name, item_category, unit, current_stock, low_stock_threshold, unit_price, purchase_price, selling_price)
                         VALUES (:name, :cat, :unit, :qty, :min_stock, :u_price, :p_price, :s_price)'
                    );
                    $insStmt->execute([
                        'name'      => $itemName,
                        'cat'       => $category,
                        'unit'      => $unit,
                        'qty'       => $qty,
                        'min_stock' => $minStock,
                        'u_price'   => $sPrice,
                        'p_price'   => $pPrice,
                        's_price'   => $sPrice,
                    ]);
                    $itemId = (int)$this->db->lastInsertId();
                }

                // Log stock movement
                $logStmt = $this->db->prepare(
                    'INSERT INTO stock_logs (item_id, change_type, quantity, reason, recorded_by)
                     VALUES (:item_id, "purchase_in", :qty, :reason, :rec_by)'
                );
                $logStmt->execute([
                    'item_id' => $itemId,
                    'qty'     => $qty,
                    'reason'  => "Stock Purchase ({$itemName})",
                    'rec_by'  => $createdBy,
                ]);

                $processedItems[] = [
                    'item_id'        => $itemId,
                    'item_name'      => $itemName,
                    'category'       => $category,
                    'quantity'       => $qty,
                    'unit'           => $unit,
                    'purchase_price' => $pPrice,
                    'selling_price'  => $sPrice,
                    'min_stock'      => $minStock,
                    'total_cost'     => $lineTotal,
                ];
            }

            $amountPaid = (float)($data['amount_paid'] ?? ($paymentStatus === 'paid' ? $totalAmount : 0.0));
            $amountDue = max(0.0, round($totalAmount - $amountPaid, 2));

            if ($amountDue <= 0 && $totalAmount > 0) {
                $paymentStatus = 'paid';
            } elseif ($amountPaid > 0) {
                $paymentStatus = 'partially_paid';
            } else {
                $paymentStatus = 'pending';
            }

            $poNumber = $this->generatePurchaseNumber();

            $poStmt = $this->db->prepare(
                'INSERT INTO purchases
                    (purchase_number, supplier_id, total_amount, amount_paid, amount_due, payment_status, payment_method, notes, purchase_date, created_by)
                 VALUES
                    (:po_num, :supplier_id, :total, :paid, :due, :status, :method, :notes, :p_date, :created_by)'
            );

            $poStmt->execute([
                'po_num'      => $poNumber,
                'supplier_id' => $supplierId,
                'total'       => $totalAmount,
                'paid'        => $amountPaid,
                'due'         => $amountDue,
                'status'      => $paymentStatus,
                'method'      => $paymentMethod,
                'notes'       => $notes,
                'p_date'      => $purchaseDate,
                'created_by'  => $createdBy,
            ]);

            $purchaseId = (int)$this->db->lastInsertId();

            $itemStmt = $this->db->prepare(
                'INSERT INTO purchase_items (purchase_id, item_id, item_name, category, quantity, unit, purchase_price, selling_price, min_stock_level, total_cost)
                 VALUES (:p_id, :item_id, :item_name, :category, :quantity, :unit, :purchase_price, :selling_price, :min_stock_level, :total_cost)'
            );

            foreach ($processedItems as $pi) {
                $itemStmt->execute([
                    'p_id'            => $purchaseId,
                    'item_id'         => $pi['item_id'],
                    'item_name'       => $pi['item_name'],
                    'category'        => $pi['category'],
                    'quantity'        => $pi['quantity'],
                    'unit'            => $pi['unit'],
                    'purchase_price'  => $pi['purchase_price'],
                    'selling_price'   => $pi['selling_price'],
                    'min_stock_level' => $pi['min_stock'],
                    'total_cost'      => $pi['total_cost'],
                ]);
            }

            $this->db->commit();

            return [
                'purchase_id'     => $purchaseId,
                'purchase_number' => $poNumber,
                'total_amount'    => $totalAmount,
                'amount_paid'     => $amountPaid,
                'amount_due'      => $amountDue,
                'payment_status'  => $paymentStatus,
            ];
        } catch (Exception $e) {
            $this->db->rollBack();
            throw $e;
        }
    }

    public function listAll(): array
    {
        $stmt = $this->db->query(
            'SELECT p.*, s.supplier_name, s.phone AS supplier_phone, s.company_name
             FROM purchases p
             JOIN suppliers s ON s.id = p.supplier_id
             ORDER BY p.created_at DESC'
        );
        return $stmt->fetchAll();
    }

    public function getDetails(int $id): ?array
    {
        $stmt = $this->db->prepare(
            'SELECT p.*, s.supplier_name, s.phone AS supplier_phone, s.email AS supplier_email, s.company_name, s.gstin, s.address
             FROM purchases p
             JOIN suppliers s ON s.id = p.supplier_id
             WHERE p.id = :id LIMIT 1'
        );
        $stmt->execute(['id' => $id]);
        $purchase = $stmt->fetch();

        if (!$purchase) return null;

        $itemsStmt = $this->db->prepare('SELECT * FROM purchase_items WHERE purchase_id = :id');
        $itemsStmt->execute(['id' => $id]);
        $purchase['items'] = $itemsStmt->fetchAll();

        return $purchase;
    }
}
