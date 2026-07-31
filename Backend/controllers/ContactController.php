<?php
/**
 * ContactController — handles "send us a message" form
 * and auto-creates a CRM lead (a contact form is a sales opportunity too).
 */

require_once __DIR__ . '/../models/ContactMessage.php';
require_once __DIR__ . '/../models/Lead.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Validator.php';

class ContactController
{
    private const TOPIC_TO_SERVICE_LABEL = [
        'general_inquiry'    => 'General Inquiry',
        'ac_repair_request'  => 'AC Repair Request',
        'commercial_hvac'    => 'Commercial HVAC',
        'amc_maintenance'    => 'AMC Maintenance',
    ];

    /**
     * POST /api/contact/create
     * No auth required — public contact form.
     */
    public function create(): void
    {
        $data = json_decode(file_get_contents('php://input'), true) ?? [];

        $validator = new Validator();
        $validator->required($data, ['full_name', 'email_address', 'phone_number', 'inquiry_topic', 'message_requirements'])
            ->email($data, 'email_address')
            ->phone($data, 'phone_number')
            ->inList($data, 'inquiry_topic', array_keys(self::TOPIC_TO_SERVICE_LABEL))
            ->maxLength($data, 'message_requirements', 500);

        if ($validator->fails()) {
            Response::error($validator->firstError(), 422);
        }

        // ---- Save the contact message ----
        $contactModel = new ContactMessage();
        $messageId = $contactModel->create([
            'full_name'            => Validator::clean($data['full_name']),
            'email_address'        => Validator::clean($data['email_address']),
            'phone_number'         => Validator::clean($data['phone_number']),
            'inquiry_topic'        => $data['inquiry_topic'],
            'message_requirements' => Validator::clean($data['message_requirements']),
        ]);

        // ---- Auto-create a CRM lead ----
        $leadModel = new Lead();
        $leadId = $leadModel->create([
            'contact_message_id' => $messageId,
            'customer_name'      => Validator::clean($data['full_name']),
            'phone_number'       => Validator::clean($data['phone_number']),
            'email_address'      => Validator::clean($data['email_address']),
            'source'             => 'Website - Contact Form',
            'service_type'       => self::TOPIC_TO_SERVICE_LABEL[$data['inquiry_topic']],
            'status'             => 'New',
            'notes'              => Validator::clean($data['message_requirements']),
        ]);

        Response::success('Thanks for reaching out! Our team will contact you within 15 minutes.', [
            'message_id' => $messageId,
            'lead_id'    => $leadId,
        ], 201);
    }
}
