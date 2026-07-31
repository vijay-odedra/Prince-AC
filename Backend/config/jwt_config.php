<?php
/**
 * JWT Configuration
 * Prince AC Backend
 *
 * IMPORTANT: Change JWT_SECRET_KEY to a long random string in production.
 * Generate one with: php -r "echo bin2hex(random_bytes(32));"
 */

define('JWT_SECRET_KEY', 'CHANGE_THIS_TO_A_LONG_RANDOM_SECRET_KEY_1234567890');
define('JWT_ALGO', 'HS256');
define('JWT_ISSUER', 'princeac.com');
define('JWT_EXPIRY_SECONDS', 60 * 60 * 24 * 7); // 7 days
