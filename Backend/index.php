<?php
/**
 * Prince AC Backend — Single Entry Point
 * All requests to /api/* are routed through here.
 */

// ---- CORS (adjust origin for production) ----
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json");

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once __DIR__ . '/utils/Response.php';
require_once __DIR__ . '/routes/api.php';

// ---- Parse request path ----
$requestUri = $_SERVER['REQUEST_URI'];
$path = parse_url($requestUri, PHP_URL_PATH);

// Strip base path if the app isn't served from web root
// e.g. if running via `php -S localhost:8000` from inside /backend, this is usually already clean.
$path = preg_replace('#^/backend#', '', $path);

// Strip the /api prefix
if (strpos($path, '/api') === 0) {
    $path = substr($path, 4); // remove "/api"
} else {
    Response::notFound('Invalid API path. All routes must start with /api');
}

// Normalize trailing slash
$path = rtrim($path, '/');
if ($path === '') {
    $path = '/';
}

$method = $_SERVER['REQUEST_METHOD'];

try {
    routeApiRequest($method, $path);
} catch (Throwable $e) {
    Response::serverError('Unexpected error: ' . $e->getMessage());
}
