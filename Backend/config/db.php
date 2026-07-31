<?php
/**
 * Database connection (PDO)
 * Prince AC Backend
 */

class Database
{
    private static ?PDO $instance = null;

    // ---- EDIT THESE FOR YOUR ENVIRONMENT ----
    private static string $host = 'localhost';
    private static string $dbName = 'prince_ac';
    private static string $username = 'root';
    private static string $password = '';
    private static string $charset = 'utf8mb4';
    // ------------------------------------------

    public static function getConnection(): PDO
    {
        if (self::$instance === null) {
            $dsn = "mysql:host=" . self::$host . ";dbname=" . self::$dbName . ";charset=" . self::$charset;

            $options = [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES   => false,
            ];

            try {
                self::$instance = new PDO($dsn, self::$username, self::$password, $options);
            } catch (PDOException $e) {
                http_response_code(500);
                header('Content-Type: application/json');
                echo json_encode([
                    'success' => false,
                    'message' => 'Database connection failed: ' . $e->getMessage(),
                    'data'    => null,
                ]);
                exit();
            }
        }

        return self::$instance;
    }
}
