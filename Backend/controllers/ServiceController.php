<?php
/**
 * ServiceController — powers the booking form's dynamic services dropdown
 */

require_once __DIR__ . '/../models/Service.php';
require_once __DIR__ . '/../utils/Response.php';

class ServiceController
{
    /**
     * GET /api/services/list
     * Public — no auth required. Used by the booking form multi-select.
     */
    public function list(): void
    {
        $serviceModel = new Service();
        $services = $serviceModel->getAllActive();

        Response::success('Services retrieved', $services);
    }
}
