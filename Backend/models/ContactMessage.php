<?php
/**
 * ContactMessage Model — "send us a message" contact form
 */

require_once __DIR__ . '/../config/db.php';

class ContactMessage
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    public function create(array $data): int
    {
        $stmt = $this->db->prepare(
            'INSERT INTO contact_messages
                (full_name, email_address, phone_number, inquiry_topic, message_requirements)
             VALUES
                (:full_name, :email_address, :phone_number, :inquiry_topic, :message_requirements)'
        );

        $stmt->execute([
            'full_name'            => $data['full_name'],
            'email_address'        => $data['email_address'],
            'phone_number'         => $data['phone_number'],
            'inquiry_topic'        => $data['inquiry_topic'],
            'message_requirements' => $data['message_requirements'],
        ]);

        return (int)$this->db->lastInsertId();
    }

    public function findById(int $id): ?array
    {
        $stmt = $this->db->prepare('SELECT * FROM contact_messages WHERE id = :id LIMIT 1');
        $stmt->execute(['id' => $id]);
        $message = $stmt->fetch();
        return $message ?: null;
    }
}
