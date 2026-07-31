<?php
/**
 * AuthMiddleware — verifies JWT token from Authorization header
 * and optionally checks role-based access.
 */

require_once __DIR__ . '/../utils/JWTHandler.php';
require_once __DIR__ . '/../utils/Response.php';

class AuthMiddleware
{
    /**
     * Extract Bearer token from Authorization header
     */
    private static function getBearerToken(): ?string
    {
        $headers = null;

        if (isset($_SERVER['Authorization'])) {
            $headers = trim($_SERVER['Authorization']);
        } elseif (isset($_SERVER['HTTP_AUTHORIZATION'])) {
            $headers = trim($_SERVER['HTTP_AUTHORIZATION']);
        } elseif (function_exists('apache_request_headers')) {
            $requestHeaders = apache_request_headers();
            $requestHeaders = array_combine(
                array_map('ucwords', array_keys($requestHeaders)),
                array_values($requestHeaders)
            );
            if (isset($requestHeaders['Authorization'])) {
                $headers = trim($requestHeaders['Authorization']);
            }
        }

        if ($headers && preg_match('/Bearer\s(\S+)/', $headers, $matches)) {
            return $matches[1];
        }

        return null;
    }

    /**
     * Verify token is present and valid. Returns decoded payload.
     * Call this at the top of any protected controller method.
     */
    public static function verifyToken(): array
    {
        $token = self::getBearerToken();

        if (!$token) {
            Response::unauthorized('Missing authentication token');
        }

        $payload = JWTHandler::verify($token);

        if (!$payload) {
            Response::unauthorized('Invalid or expired token');
        }

        return $payload;
    }

    /**
     * Verify token AND ensure the user's role is in the allowed list.
     * Usage: AuthMiddleware::requireRole(['admin', 'office_staff']);
     */
    public static function requireRole(array $allowedRoles): array
    {
        $payload = self::verifyToken();

        if (!isset($payload['role']) || !in_array($payload['role'], $allowedRoles, true)) {
            Response::forbidden('You do not have permission to access this resource');
        }

        return $payload;
    }

    /**
     * Verify token belongs to a customer (user_type = 'customer')
     */
    public static function requireCustomer(): array
    {
        $payload = self::verifyToken();

        if (!isset($payload['user_type']) || $payload['user_type'] !== 'customer') {
            Response::forbidden('Customer authentication required');
        }

        return $payload;
    }
}
