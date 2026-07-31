<?php
/**
 * Lead Model — CRM leads pipeline (New -> Contacted -> Follow-up -> Quotation Sent -> Won/Lost)
 */

require_once __DIR__ . '/../config/db.php';

class Lead
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    /**
     * Create a lead and log its initial status into lead_status_history.
     * Used for: website bookings, contact form submissions, and manual entry.
     */
    public function create(array $data): int
    {
        $this->db->beginTransaction();

        try {
            $stmt = $this->db->prepare(
                'INSERT INTO leads
                    (booking_id, contact_message_id, customer_name, phone_number, email_address,
                     source, service_type, status, assigned_to, follow_up_due, notes, created_by)
                 VALUES
                    (:booking_id, :contact_message_id, :customer_name, :phone_number, :email_address,
                     :source, :service_type, :status, :assigned_to, :follow_up_due, :notes, :created_by)'
            );

            $stmt->execute([
                'booking_id'         => $data['booking_id'] ?? null,
                'contact_message_id' => $data['contact_message_id'] ?? null,
                'customer_name'      => $data['customer_name'],
                'phone_number'       => $data['phone_number'],
                'email_address'      => $data['email_address'] ?? null,
                'source'             => $data['source'],
                'service_type'       => $data['service_type'] ?? null,
                'status'             => $data['status'] ?? 'New',
                'assigned_to'        => $data['assigned_to'] ?? null,
                'follow_up_due'      => $data['follow_up_due'] ?? date('Y-m-d H:i:s', strtotime('+1 day')),
                'notes'              => $data['notes'] ?? null,
                'created_by'         => $data['created_by'] ?? null,
            ]);

            $leadId = (int)$this->db->lastInsertId();

            $historyStmt = $this->db->prepare(
                'INSERT INTO lead_status_history (lead_id, status, changed_by) VALUES (:lead_id, :status, :changed_by)'
            );
            $historyStmt->execute([
                'lead_id'    => $leadId,
                'status'     => $data['status'] ?? 'New',
                'changed_by' => $data['created_by'] ?? null,
            ]);

            $this->db->commit();
            return $leadId;
        } catch (Exception $e) {
            $this->db->rollBack();
            throw $e;
        }
    }

    public function findById(int $id): ?array
    {
        $stmt = $this->db->prepare('SELECT * FROM leads WHERE id = :id LIMIT 1');
        $stmt->execute(['id' => $id]);
        $lead = $stmt->fetch();
        return $lead ?: null;
    }

    /**
     * Update a lead's pipeline status and log the change in history.
     * (Full pipeline management API comes in the CRM phase — this is the
     * shared helper both this phase and that phase will use.)
     */
    public function updateStatus(int $leadId, string $status, ?int $changedBy = null): void
    {
        $this->db->beginTransaction();

        try {
            $stmt = $this->db->prepare('UPDATE leads SET status = :status WHERE id = :id');
            $stmt->execute(['status' => $status, 'id' => $leadId]);

            $historyStmt = $this->db->prepare(
                'INSERT INTO lead_status_history (lead_id, status, changed_by) VALUES (:lead_id, :status, :changed_by)'
            );
            $historyStmt->execute(['lead_id' => $leadId, 'status' => $status, 'changed_by' => $changedBy]);

            $this->db->commit();
        } catch (Exception $e) {
            $this->db->rollBack();
            throw $e;
        }
    }

    /**
     * Count new leads (for CRM dashboard)
     */
    public function countNew(): int
    {
        $stmt = $this->db->query("SELECT COUNT(*) as cnt FROM leads WHERE status = 'New'");
        $result = $stmt->fetch();
        return (int)($result['cnt'] ?? 0);
    }

    /**
     * Count leads whose follow-up is due now or overdue, and not yet closed.
     */
    public function countPendingFollowUps(): int
    {
        $stmt = $this->db->query(
            "SELECT COUNT(*) as cnt FROM leads
             WHERE follow_up_due <= NOW() AND status NOT IN ('Won', 'Lost')"
        );
        $result = $stmt->fetch();
        return (int)($result['cnt'] ?? 0);
    }

    /**
     * All leads grouped by pipeline stage — used to render the Kanban-style
     * pipeline view (New -> Contacted -> Follow-up -> Quotation Sent -> Won/Lost).
     */
    public function getPipeline(): array
    {
        $stages = ['New', 'Contacted', 'Follow-up', 'Quotation Sent', 'Won', 'Lost'];
        $pipeline = [];

        foreach ($stages as $stage) {
            $stmt = $this->db->prepare(
                'SELECT l.*, a.full_name AS assigned_to_name
                 FROM leads l
                 LEFT JOIN admins a ON a.id = l.assigned_to
                 WHERE l.status = :status
                 ORDER BY l.created_at DESC'
            );
            $stmt->execute(['status' => $stage]);
            $pipeline[$stage] = $stmt->fetchAll();
        }

        return $pipeline;
    }

    /**
     * Status change timeline for a single lead (for the lead detail view).
     */
    public function getHistory(int $leadId): array
    {
        $stmt = $this->db->prepare(
            'SELECT h.*, a.full_name AS changed_by_name
             FROM lead_status_history h
             LEFT JOIN admins a ON a.id = h.changed_by
             WHERE h.lead_id = :lead_id
             ORDER BY h.changed_at ASC'
        );
        $stmt->execute(['lead_id' => $leadId]);
        return $stmt->fetchAll();
    }

    /**
     * Assign a lead to a staff/technician member.
     */
    public function assignTo(int $leadId, int $adminId): void
    {
        $stmt = $this->db->prepare('UPDATE leads SET assigned_to = :assigned_to WHERE id = :id');
        $stmt->execute(['assigned_to' => $adminId, 'id' => $leadId]);
    }
}
