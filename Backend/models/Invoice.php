<?php
/**
 * Invoice Model — full ERP billing: invoice creation with GST calculation,
 * line items, payment recording, update, delete, and dashboard revenue aggregates.
 */

require_once __DIR__ . '/../config/db.php';

class Invoice
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    /**
     * Generate the next invoice number for the current year, e.g. REC-2026-000125 / INV-2026-0001
     */
    private function generateInvoiceNumber(): string
    {
        $year = date('Y');
        $stmt = $this->db->prepare(
            "SELECT COUNT(*) as cnt FROM invoices WHERE invoice_number LIKE :pattern OR invoice_number LIKE :rec_pattern"
        );
        $stmt->execute(['pattern' => "INV-{$year}-%", 'rec_pattern' => "REC-{$year}-%"]);
        $count = (int)$stmt->fetch()['cnt'];
        $next = $count + 1;

        return sprintf('REC-%s-%06d', $year, $next);
    }

    /**
     * Create an invoice with line items and automatic GST calculation.
     */
    public function create(array $data, array $items): array
    {
        $this->db->beginTransaction();

        try {
            $subtotal = 0.0;
            $totalGstAmount = 0.0;
            $lineItems = [];

            foreach ($items as $item) {
                $quantity = (float)$item['quantity'];
                $unitPrice = (float)$item['unit_price'];
                $gstRate = (float)($item['gst_rate'] ?? 0.00);
                $lineTotal = round($quantity * $unitPrice, 2);
                $lineGst = round($lineTotal * ($gstRate / 100), 2);

                $subtotal += $lineTotal;
                $totalGstAmount += $lineGst;

                $lineItems[] = [
                    'item_description' => $item['item_description'],
                    'quantity'          => $quantity,
                    'unit_price'        => $unitPrice,
                    'gst_rate'          => $gstRate,
                    'line_total'        => $lineTotal,
                ];
            }

            $companyState = $data['company_state'] ?? 'Gujarat';
            $customerState = $data['customer_state'] ?? $companyState;
            $isIntraState = strcasecmp($companyState, $customerState) === 0;

            $cgstAmount = 0.0;
            $sgstAmount = 0.0;
            $igstAmount = 0.0;

            if ($isIntraState) {
                $cgstAmount = round($totalGstAmount / 2, 2);
                $sgstAmount = round($totalGstAmount / 2, 2);
            } else {
                $igstAmount = round($totalGstAmount, 2);
            }

            $discountAmount = (float)($data['discount_amount'] ?? 0.0);
            $totalAmount = round($subtotal + $cgstAmount + $sgstAmount + $igstAmount - $discountAmount, 2);
            if ($totalAmount < 0) $totalAmount = 0.0;

            $invoiceNumber = $this->generateInvoiceNumber();

            $stmt = $this->db->prepare(
                'INSERT INTO invoices
                    (invoice_number, booking_id, user_id, customer_name, customer_phone, customer_gstin, billing_address,
                     customer_state, company_state, subtotal, cgst_amount, sgst_amount, igst_amount, discount_amount,
                     total_amount, amount_paid, amount_due, payment_status, invoice_date, due_date, created_by)
                 VALUES
                    (:invoice_number, :booking_id, :user_id, :customer_name, :customer_phone, :customer_gstin, :billing_address,
                     :customer_state, :company_state, :subtotal, :cgst_amount, :sgst_amount, :igst_amount, :discount_amount,
                     :total_amount, 0.00, :amount_due, "unpaid", :invoice_date, :due_date, :created_by)'
            );

            $stmt->execute([
                'invoice_number'  => $invoiceNumber,
                'booking_id'      => $data['booking_id'] ?? null,
                'user_id'         => $data['user_id'] ?? null,
                'customer_name'   => $data['customer_name'],
                'customer_phone'  => $data['customer_phone'] ?? null,
                'customer_gstin'  => $data['customer_gstin'] ?? null,
                'billing_address' => $data['billing_address'] ?? null,
                'customer_state'  => $customerState,
                'company_state'   => $companyState,
                'subtotal'        => $subtotal,
                'cgst_amount'     => $cgstAmount,
                'sgst_amount'     => $sgstAmount,
                'igst_amount'     => $igstAmount,
                'discount_amount' => $discountAmount,
                'total_amount'    => $totalAmount,
                'amount_due'      => $totalAmount,
                'invoice_date'    => $data['invoice_date'] ?? date('Y-m-d'),
                'due_date'        => $data['due_date'] ?? null,
                'created_by'      => $data['created_by'] ?? null,
            ]);

            $invoiceId = (int)$this->db->lastInsertId();

            $itemStmt = $this->db->prepare(
                'INSERT INTO invoice_items (invoice_id, item_description, quantity, unit_price, gst_rate, line_total)
                 VALUES (:invoice_id, :item_description, :quantity, :unit_price, :gst_rate, :line_total)'
            );
            foreach ($lineItems as $li) {
                $itemStmt->execute([
                    'invoice_id'        => $invoiceId,
                    'item_description'  => $li['item_description'],
                    'quantity'          => $li['quantity'],
                    'unit_price'        => $li['unit_price'],
                    'gst_rate'          => $li['gst_rate'],
                    'line_total'        => $li['line_total'],
                ]);
            }

            $this->db->commit();

            return [
                'invoice_id'     => $invoiceId,
                'invoice_number' => $invoiceNumber,
                'subtotal'       => $subtotal,
                'cgst_amount'    => $cgstAmount,
                'sgst_amount'    => $sgstAmount,
                'igst_amount'    => $igstAmount,
                'discount_amount'=> $discountAmount,
                'total_amount'   => $totalAmount,
            ];
        } catch (Exception $e) {
            $this->db->rollBack();
            throw $e;
        }
    }

    /**
     * Update an existing invoice and its line items.
     */
    public function update(int $id, array $data, array $items): bool
    {
        $this->db->beginTransaction();

        try {
            $subtotal = 0.0;
            $totalGstAmount = 0.0;
            $lineItems = [];

            foreach ($items as $item) {
                $quantity = (float)$item['quantity'];
                $unitPrice = (float)$item['unit_price'];
                $gstRate = (float)($item['gst_rate'] ?? 0.00);
                $lineTotal = round($quantity * $unitPrice, 2);
                $lineGst = round($lineTotal * ($gstRate / 100), 2);

                $subtotal += $lineTotal;
                $totalGstAmount += $lineGst;

                $lineItems[] = [
                    'item_description' => $item['item_description'],
                    'quantity'          => $quantity,
                    'unit_price'        => $unitPrice,
                    'gst_rate'          => $gstRate,
                    'line_total'        => $lineTotal,
                ];
            }

            $discountAmount = (float)($data['discount_amount'] ?? 0.0);
            $totalAmount = round($subtotal + $totalGstAmount - $discountAmount, 2);
            if ($totalAmount < 0) $totalAmount = 0.0;

            // Get existing amount paid
            $existingStmt = $this->db->prepare('SELECT amount_paid FROM invoices WHERE id = :id');
            $existingStmt->execute(['id' => $id]);
            $existing = $existingStmt->fetch();
            $amountPaid = (float)($existing['amount_paid'] ?? 0.0);
            $amountDue = max(0.0, round($totalAmount - $amountPaid, 2));

            $status = 'unpaid';
            if ($amountDue <= 0 && $totalAmount > 0) {
                $status = 'paid';
            } elseif ($amountPaid > 0) {
                $status = 'partial';
            }

            $stmt = $this->db->prepare(
                'UPDATE invoices SET
                    customer_name = :customer_name,
                    customer_phone = :customer_phone,
                    billing_address = :billing_address,
                    invoice_date = :invoice_date,
                    subtotal = :subtotal,
                    discount_amount = :discount_amount,
                    total_amount = :total_amount,
                    amount_due = :amount_due,
                    payment_status = :status
                 WHERE id = :id'
            );

            $stmt->execute([
                'customer_name'   => $data['customer_name'],
                'customer_phone'  => $data['customer_phone'] ?? null,
                'billing_address' => $data['billing_address'] ?? null,
                'invoice_date'    => $data['invoice_date'] ?? date('Y-m-d'),
                'subtotal'        => $subtotal,
                'discount_amount' => $discountAmount,
                'total_amount'    => $totalAmount,
                'amount_due'      => $amountDue,
                'status'          => $status,
                'id'              => $id,
            ]);

            // Replace items
            $delItems = $this->db->prepare('DELETE FROM invoice_items WHERE invoice_id = :id');
            $delItems->execute(['id' => $id]);

            $itemStmt = $this->db->prepare(
                'INSERT INTO invoice_items (invoice_id, item_description, quantity, unit_price, gst_rate, line_total)
                 VALUES (:invoice_id, :item_description, :quantity, :unit_price, :gst_rate, :line_total)'
            );
            foreach ($lineItems as $li) {
                $itemStmt->execute([
                    'invoice_id'        => $id,
                    'item_description'  => $li['item_description'],
                    'quantity'          => $li['quantity'],
                    'unit_price'        => $li['unit_price'],
                    'gst_rate'          => $li['gst_rate'],
                    'line_total'        => $li['line_total'],
                ]);
            }

            $this->db->commit();
            return true;
        } catch (Exception $e) {
            $this->db->rollBack();
            throw $e;
        }
    }

    /**
     * Delete an invoice by id.
     */
    public function delete(int $id): bool
    {
        $this->db->beginTransaction();
        try {
            $stmt1 = $this->db->prepare('DELETE FROM invoice_items WHERE invoice_id = :id');
            $stmt1->execute(['id' => $id]);

            $stmt2 = $this->db->prepare('DELETE FROM payments WHERE invoice_id = :id');
            $stmt2->execute(['id' => $id]);

            $stmt3 = $this->db->prepare('DELETE FROM invoices WHERE id = :id');
            $stmt3->execute(['id' => $id]);

            $this->db->commit();
            return true;
        } catch (Exception $e) {
            $this->db->rollBack();
            throw $e;
        }
    }

    public function findById(int $id): ?array
    {
        $stmt = $this->db->prepare('SELECT * FROM invoices WHERE id = :id LIMIT 1');
        $stmt->execute(['id' => $id]);
        $invoice = $stmt->fetch();

        if (!$invoice) {
            return null;
        }

        $itemStmt = $this->db->prepare('SELECT * FROM invoice_items WHERE invoice_id = :id');
        $itemStmt->execute(['id' => $id]);
        $invoice['items'] = $itemStmt->fetchAll();

        $paymentStmt = $this->db->prepare('SELECT * FROM payments WHERE invoice_id = :id ORDER BY payment_date DESC');
        $paymentStmt->execute(['id' => $id]);
        $invoice['payments'] = $paymentStmt->fetchAll();

        return $invoice;
    }

    public function listAll(int $limit = 100): array
    {
        $stmt = $this->db->prepare('SELECT * FROM invoices ORDER BY created_at DESC LIMIT :limit');
        $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
        $stmt->execute();
        return $stmt->fetchAll();
    }

    public function recordPayment(int $invoiceId, float $amount, string $method, ?string $reference, string $paymentDate, ?int $recordedBy): array
    {
        $this->db->beginTransaction();

        try {
            $invoice = $this->findById($invoiceId);
            if (!$invoice) {
                throw new Exception('Invoice not found');
            }

            $paymentStmt = $this->db->prepare(
                'INSERT INTO payments (invoice_id, amount, payment_method, payment_reference, payment_date, recorded_by)
                 VALUES (:invoice_id, :amount, :payment_method, :payment_reference, :payment_date, :recorded_by)'
            );
            $paymentStmt->execute([
                'invoice_id'         => $invoiceId,
                'amount'             => $amount,
                'payment_method'     => $method,
                'payment_reference'  => $reference,
                'payment_date'       => $paymentDate,
                'recorded_by'        => $recordedBy,
            ]);

            $newAmountPaid = round((float)$invoice['amount_paid'] + $amount, 2);
            $newAmountDue = round((float)$invoice['total_amount'] - $newAmountPaid, 2);
            $newAmountDue = max($newAmountDue, 0);

            $status = 'partial';
            if ($newAmountDue <= 0) {
                $status = 'paid';
            } elseif ($newAmountPaid <= 0) {
                $status = 'unpaid';
            }

            $updateStmt = $this->db->prepare(
                'UPDATE invoices SET amount_paid = :paid, amount_due = :due, payment_status = :status WHERE id = :id'
            );
            $updateStmt->execute([
                'paid'   => $newAmountPaid,
                'due'    => $newAmountDue,
                'status' => $status,
                'id'     => $invoiceId,
            ]);

            $this->db->commit();

            return [
                'amount_paid'    => $newAmountPaid,
                'amount_due'     => $newAmountDue,
                'payment_status' => $status,
            ];
        } catch (Exception $e) {
            $this->db->rollBack();
            throw $e;
        }
    }

    public function getTodayRevenue(): float
    {
        $stmt = $this->db->query(
            "SELECT COALESCE(SUM(amount), 0) as total FROM payments WHERE payment_date = CURDATE()"
        );
        $result = $stmt->fetch();
        return (float)($result['total'] ?? 0);
    }

    public function getMonthlyRevenue(): float
    {
        $stmt = $this->db->query(
            "SELECT COALESCE(SUM(amount), 0) as total FROM payments
             WHERE MONTH(payment_date) = MONTH(CURDATE()) AND YEAR(payment_date) = YEAR(CURDATE())"
        );
        $result = $stmt->fetch();
        return (float)($result['total'] ?? 0);
    }

    public function getTotalDuePayments(): float
    {
        $stmt = $this->db->query(
            "SELECT COALESCE(SUM(amount_due), 0) as total FROM invoices WHERE payment_status != 'paid'"
        );
        $result = $stmt->fetch();
        return (float)($result['total'] ?? 0);
    }
}
