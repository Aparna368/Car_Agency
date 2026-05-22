<?php

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Authorization, X-Requested-With");


class JWT {
    private static $secret = "SecureCarRentalSecretKey2026";

    public static function generate($payload) {
        $header = json_encode(['typ' => 'JWT', 'alg' => 'HS256']);
        
        $base64UrlHeader = self::base64UrlEncode($header);
        $base64UrlPayload = self::base64UrlEncode(json_encode($payload));
        
        $signature = hash_hmac('sha256', $base64UrlHeader . "." . $base64UrlPayload, self::$secret, true);
        $base64UrlSignature = self::base64UrlEncode($signature);
        
        return $base64UrlHeader . "." . $base64UrlPayload . "." . $base64UrlSignature;
    }

    public static function validate($token) {
        $parts = explode('.', $token);
        if (count($parts) !== 3) {
            return false;
        }
        
        list($header, $payload, $signature) = $parts;
        
        $validSignature = hash_hmac('sha256', $header . "." . $payload, self::$secret, true);
        $base64UrlValidSignature = self::base64UrlEncode($validSignature);
        
        if (!hash_equals($base64UrlValidSignature, $signature)) {
            return false;
        }
        
        $decodedPayload = json_decode(self::base64UrlDecode($payload), true);
        
        // Check expiration if 'exp' is present
        if (isset($decodedPayload['exp']) && $decodedPayload['exp'] < time()) {
            return false;
        }
        
        return $decodedPayload;
    }

    private static function base64UrlEncode($data) {
        return str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($data));
    }

    private static function base64UrlDecode($data) {
        $remainder = strlen($data) % 4;
        if ($remainder) {
            $padlen = 4 - $remainder;
            $data .= str_repeat('=', $padlen);
        }
        return base64_decode(str_replace(['-', '_'], ['+', '/'], $data));
    }
}

function requireAuth($db, $allowed_roles = []) {
    // 1. Get Authorization Header from $_SERVER superglobals only
    $authHeader = null;

    if (isset($_SERVER['HTTP_AUTHORIZATION'])) {
        $authHeader = $_SERVER['HTTP_AUTHORIZATION'];
    } elseif (isset($_SERVER['REDIRECT_HTTP_AUTHORIZATION'])) {
        $authHeader = $_SERVER['REDIRECT_HTTP_AUTHORIZATION'];
    } elseif (isset($_SERVER['HTTP_X_AUTHORIZATION'])) {
        $authHeader = $_SERVER['HTTP_X_AUTHORIZATION'];
    } elseif (isset($_SERVER['HTTP_X_AUTH_TOKEN'])) {
        $authHeader = $_SERVER['HTTP_X_AUTH_TOKEN'];
    }
    

    if (!$authHeader) {
        http_response_code(401);
        echo json_encode(["status" => "error", "message" => "Access denied. Authorization token missing."]);
        exit();
    }

    // 2. Extract Bearer Token
    if (preg_match('/Bearer\s(\S+)/', $authHeader, $matches)) {
        $token = $matches[1];
    } else {
        http_response_code(401);
        echo json_encode(["status" => "error", "message" => "Access denied. Invalid token format."]);
        exit();
    }

    // 3. Validate Token
    $payload = JWT::validate($token);
    if (!$payload || empty($payload['username'])) {
        http_response_code(401);
        echo json_encode(["status" => "error", "message" => "Access denied. Session expired or invalid token."]);
        exit();
    }

    $username = $payload['username'];

    try {
        // 4. Query DB using username to get dynamic details
        $query = "SELECT id, username, email, role FROM users WHERE username = :username LIMIT 1";
        $stmt = $db->prepare($query);
        $stmt->bindParam(":username", $username);
        $stmt->execute();

        if ($stmt->rowCount() === 0) {
            http_response_code(401);
            echo json_encode(["status" => "error", "message" => "Access denied. User no longer exists."]);
            exit();
        }

        $user = $stmt->fetch();

        // 5. Check Roles if restricted
        if (!empty($allowed_roles) && !in_array($user['role'], $allowed_roles)) {
            http_response_code(403);
            echo json_encode(["status" => "error", "message" => "Access denied. Unauthorized role permissions."]);
            exit();
        }

        // Return user array containing 'id', 'username', 'email', 'role'
        return $user;

    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["status" => "error", "message" => "Auth database query failed: " . $e->getMessage()]);
        exit();
    }
}
?>
