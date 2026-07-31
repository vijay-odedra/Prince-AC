<?php
/**
 * Lightweight JWT Handler (HS256) — no composer dependency required.
 * Encodes/decodes JSON Web Tokens for stateless API auth.
 */

require_once __DIR__ . '/../config/jwt_config.php';

class JWTHandler
{
    /**
     * Generate a JWT for the given payload
     */
    public static function generate(array $payload): string
    {
        $header = [
            'typ' => 'JWT',
            'alg' => JWT_ALGO,
        ];

        $issuedAt = time();
        $expiresAt = $issuedAt + JWT_EXPIRY_SECONDS;

        $payload = array_merge($payload, [
            'iss' => JWT_ISSUER,
            'iat' => $issuedAt,
            'exp' => $expiresAt,
        ]);

        $headerEncoded  = self::base64UrlEncode(json_encode($header));
        $payloadEncoded = self::base64UrlEncode(json_encode($payload));

        $signature = hash_hmac(
            'sha256',
            "$headerEncoded.$payloadEncoded",
            JWT_SECRET_KEY,
            true
        );
        $signatureEncoded = self::base64UrlEncode($signature);

        return "$headerEncoded.$payloadEncoded.$signatureEncoded";
    }

    /**
     * Verify and decode a JWT. Returns payload array on success, null on failure.
     */
    public static function verify(string $token): ?array
    {
        $parts = explode('.', $token);
        if (count($parts) !== 3) {
            return null;
        }

        [$headerEncoded, $payloadEncoded, $signatureEncoded] = $parts;

        $expectedSignature = hash_hmac(
            'sha256',
            "$headerEncoded.$payloadEncoded",
            JWT_SECRET_KEY,
            true
        );
        $expectedSignatureEncoded = self::base64UrlEncode($expectedSignature);

        if (!hash_equals($expectedSignatureEncoded, $signatureEncoded)) {
            return null; // signature mismatch — tampered or invalid token
        }

        $payload = json_decode(self::base64UrlDecode($payloadEncoded), true);
        if (!is_array($payload)) {
            return null;
        }

        if (isset($payload['exp']) && time() > $payload['exp']) {
            return null; // expired
        }

        return $payload;
    }

    private static function base64UrlEncode(string $data): string
    {
        return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
    }

    private static function base64UrlDecode(string $data): string
    {
        $remainder = strlen($data) % 4;
        if ($remainder) {
            $data .= str_repeat('=', 4 - $remainder);
        }
        return base64_decode(strtr($data, '-_', '+/'));
    }
}
