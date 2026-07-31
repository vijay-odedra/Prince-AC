<?php
/**
 * BillingController — invoices, GST calculation, payments, edit, and delete.
 */

require_once __DIR__ . '/../models/Invoice.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Validator.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';

class BillingController
{
    /**
     * POST /api/billing/create-invoice
     */
    public function createInvoice(): void
    {
        $payload = AuthMiddleware::requireRole(['admin', 'office_staff']);

        $data = json_decode(file_get_contents('php://input'), true) ?? [];

        $validator = new Validator();
        $validator->required($data, ['customer_name']);

        if ($validator->fails()) {
            Response::error($validator->firstError(), 422);
        }

        if (empty($data['items']) || !is_array($data['items'])) {
            Response::error('At least one invoice item is required', 422);
        }

        foreach ($data['items'] as $index => $item) {
            if (empty($item['item_description']) || !isset($item['quantity']) || !isset($item['unit_price'])) {
                Response::error("Item at index {$index} is missing item_description, quantity, or unit_price", 422);
            }
            if ((float)$item['quantity'] <= 0 || (float)$item['unit_price'] < 0) {
                Response::error("Item at index {$index} has an invalid quantity or unit_price", 422);
            }
        }

        $invoiceModel = new Invoice();

        try {
            $result = $invoiceModel->create([
                'customer_name'   => Validator::clean($data['customer_name']),
                'customer_phone'  => isset($data['customer_phone']) ? Validator::clean($data['customer_phone']) : null,
                'customer_gstin'  => isset($data['customer_gstin']) ? Validator::clean($data['customer_gstin']) : null,
                'billing_address' => isset($data['billing_address']) ? Validator::clean($data['billing_address']) : null,
                'customer_state'  => $data['customer_state'] ?? null,
                'company_state'   => $data['company_state'] ?? null,
                'booking_id'      => $data['booking_id'] ?? null,
                'user_id'         => $data['user_id'] ?? null,
                'discount_amount' => $data['discount_amount'] ?? 0,
                'invoice_date'    => $data['invoice_date'] ?? null,
                'due_date'        => $data['due_date'] ?? null,
                'created_by'      => $payload['sub'],
            ], $data['items']);

            Response::success('Invoice created successfully', $result, 201);
        } catch (Exception $e) {
            Response::serverError('Failed to create invoice: ' . $e->getMessage());
        }
    }

    /**
     * POST /api/billing/update-invoice
     */
    public function updateInvoice(): void
    {
        AuthMiddleware::requireRole(['admin', 'office_staff']);

        $data = json_decode(file_get_contents('php://input'), true) ?? [];
        $invoiceId = (int)($data['id'] ?? $data['invoice_id'] ?? 0);

        if ($invoiceId <= 0) {
            Response::error('id or invoice_id is required', 422);
        }

        if (empty($data['customer_name'])) {
            Response::error('Customer name is required', 422);
        }

        $items = $data['items'] ?? [];
        if (!is_array($items) || empty($items)) {
            Response::error('At least one line item is required', 422);
        }

        $invoiceModel = new Invoice();
        try {
            $invoiceModel->update($invoiceId, $data, $items);
            Response::success('Receipt updated successfully', ['invoice_id' => $invoiceId]);
        } catch (Exception $e) {
            Response::serverError('Failed to update receipt: ' . $e->getMessage());
        }
    }

    /**
     * POST or DELETE /api/billing/delete-invoice
     */
    public function deleteInvoice(): void
    {
        AuthMiddleware::requireRole(['admin', 'office_staff']);

        $data = json_decode(file_get_contents('php://input'), true) ?? [];
        $invoiceId = (int)($_GET['invoice_id'] ?? $data['invoice_id'] ?? $data['id'] ?? 0);

        if ($invoiceId <= 0) {
            Response::error('invoice_id parameter is required', 422);
        }

        $invoiceModel = new Invoice();
        try {
            $invoiceModel->delete($invoiceId);
            Response::success('Receipt deleted successfully', ['invoice_id' => $invoiceId]);
        } catch (Exception $e) {
            Response::serverError('Failed to delete receipt: ' . $e->getMessage());
        }
    }

    /**
     * GET /api/billing/invoice?invoice_id=X
     */
    public function getInvoice(): void
    {
        AuthMiddleware::requireRole(['admin', 'office_staff']);

        $invoiceId = isset($_GET['invoice_id']) ? (int)$_GET['invoice_id'] : 0;
        if ($invoiceId <= 0) {
            Response::error('invoice_id query parameter is required', 422);
        }

        $invoiceModel = new Invoice();
        $invoice = $invoiceModel->findById($invoiceId);

        if (!$invoice) {
            Response::notFound('Invoice not found');
        }

        Response::success('Invoice retrieved', $invoice);
    }

    /**
     * GET /api/billing/list-invoices
     */
    public function listInvoices(): void
    {
        AuthMiddleware::requireRole(['admin', 'office_staff']);

        $invoiceModel = new Invoice();
        Response::success('Invoices retrieved', $invoiceModel->listAll());
    }

    /**
     * POST /api/billing/record-payment
     */
    public function recordPayment(): void
    {
        $payload = AuthMiddleware::requireRole(['admin', 'office_staff']);

        $data = json_decode(file_get_contents('php://input'), true) ?? [];

        $validator = new Validator();
        $validator->required($data, ['invoice_id', 'amount', 'payment_method'])
            ->inList($data, 'payment_method', ['cash', 'card', 'upi', 'bank_transfer', 'cheque', 'other']);

        if ($validator->fails()) {
            Response::error($validator->firstError(), 422);
        }

        if ((float)$data['amount'] <= 0) {
            Response::error('Payment amount must be greater than zero', 422);
        }

        $invoiceModel = new Invoice();
        $invoice = $invoiceModel->findById((int)$data['invoice_id']);

        if (!$invoice) {
            Response::notFound('Invoice not found');
        }

        if ((float)$data['amount'] > (float)$invoice['amount_due']) {
            Response::error('Payment amount exceeds the remaining due amount of ' . $invoice['amount_due'], 422);
        }

        try {
            $result = $invoiceModel->recordPayment(
                (int)$data['invoice_id'],
                (float)$data['amount'],
                $data['payment_method'],
                isset($data['payment_reference']) ? Validator::clean($data['payment_reference']) : null,
                $data['payment_date'] ?? date('Y-m-d'),
                $payload['sub']
            );

            Response::success('Payment recorded successfully', $result);
        } catch (Exception $e) {
            Response::serverError('Failed to record payment: ' . $e->getMessage());
        }
    }
}
