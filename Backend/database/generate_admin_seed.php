<?php
/**
 * Run this ONCE from the command line to generate the SQL insert
 * statement for your first admin account, using a real bcrypt hash.
 *
 * Usage:
 *   php generate_admin_seed.php "admin@princeac.com" "Admin@098" "Prince AC Admin"
 */

if ($argc < 4) {
    echo "Usage: php generate_admin_seed.php <email> <password> <full_name>\n";
    exit(1);
}

$email = $argv[1];
$password = $argv[2];
$fullName = $argv[3];

$hash = password_hash($password, PASSWORD_BCRYPT);

echo "\n-- Run this SQL to create your admin account: --\n\n";
echo "INSERT INTO admins (full_name, email_address, password_hash, role) VALUES\n";
echo "('" . addslashes($fullName) . "', '" . addslashes($email) . "', '" . $hash . "', 'admin');\n\n";
