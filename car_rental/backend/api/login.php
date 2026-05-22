<?php
// User Login API Endpoint

require_once "bootstrap.php";

restrictMethod(['POST']);
$data = getJsonPayload();

// Validate input fields
if (empty($data->login) || empty($data->password)) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Login credentials (username/email and password) are required."]);
    exit();
}

$login_term = trim($data->login);
$password = $data->password;

try {
    // Check if user exists by either username or email
    $query = "SELECT * FROM users WHERE username = :login OR email = :login LIMIT 1";
    $stmt = $db->prepare($query);
    $stmt->bindParam(":login", $login_term);
    $stmt->execute();

    if ($stmt->rowCount() === 0) {
        http_response_code(401);
        echo json_encode(["status" => "error", "message" => "Invalid credentials: User does not exist."]);
        exit();
    }

    $user = $stmt->fetch();

    // Verify password hash
    if (password_verify($password, $user['password'])) {
        // Generate JWT Token
        $payload = [
            "username" => $user['username'],
            "exp" => time() + (24 * 60 * 60) // 24 hours expiration
        ];
        $token = JWT::generate($payload);

        http_response_code(200);
        echo json_encode([
            "status" => "success",
            "message" => "Login successful.",
            "token" => $token,
            "user" => [
                "id" => (int)$user['id'],
                "username" => $user['username'],
                "email" => $user['email'],
                "role" => $user['role']
            ]
        ]);
    } else {
        http_response_code(401);
        echo json_encode(["status" => "error", "message" => "Invalid credentials: Incorrect password."]);
    }
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Database exception: " . $e->getMessage()]);
}
?>
