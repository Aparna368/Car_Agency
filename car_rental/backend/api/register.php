<?php
// User Registration API Endpoint

require_once "bootstrap.php";

restrictMethod(['POST']);
$data = getJsonPayload();

// Validate input fields
if (
    empty($data->username) || 
    empty($data->email) || 
    empty($data->password) || 
    empty($data->role)
) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "All fields (username, email, password, role) are required."]);
    exit();
}

$username = trim($data->username);
$email = trim($data->email);
$password = $data->password;
$role = trim($data->role);

// Validate email format
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Invalid email format."]);
    exit();
}

// Validate role
if ($role !== 'customer' && $role !== 'agency') {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Role must be either 'customer' or 'agency'."]);
    exit();
}

try {
    // Check if username or email already exists in the system
    // This naturally enforces the assignment rule: "Agency's email/username can not registered as customer or vice-versa"
    $check_query = "SELECT id, username, email FROM users WHERE username = :username OR email = :email LIMIT 1";
    $stmt = $db->prepare($check_query);
    $stmt->bindParam(":username", $username);
    $stmt->bindParam(":email", $email);
    $stmt->execute();

    if ($stmt->rowCount() > 0) {
        $existing = $stmt->fetch();
        if ($existing['username'] === $username) {
            http_response_code(400);
            echo json_encode(["status" => "error", "message" => "Username is already taken by another account."]);
        } else {
            http_response_code(400);
            echo json_encode(["status" => "error", "message" => "Email is already registered under another account."]);
        }
        exit();
    }

    // Hash the password securely
    $hashed_password = password_hash($password, PASSWORD_BCRYPT);

    // Insert user record
    $insert_query = "INSERT INTO users (username, email, password, role) VALUES (:username, :email, :password, :role)";
    $insert_stmt = $db->prepare($insert_query);
    $insert_stmt->bindParam(":username", $username);
    $insert_stmt->bindParam(":email", $email);
    $insert_stmt->bindParam(":password", $hashed_password);
    $insert_stmt->bindParam(":role", $role);

    if ($insert_stmt->execute()) {
        $user_id = $db->lastInsertId();

        // Generate JWT Token
        $payload = [
            "username" => $username,
            "exp" => time() + (24 * 60 * 60) // 24 hours expiration
        ];
        $token = JWT::generate($payload);

        http_response_code(201);
        echo json_encode([
            "status" => "success", 
            "message" => "User registered successfully.",
            "token" => $token,
            "user" => [
                "id" => $user_id,
                "username" => $username,
                "email" => $email,
                "role" => $role
            ]
        ]);
    } else {
        http_response_code(500);
        echo json_encode(["status" => "error", "message" => "Failed to register user."]);
    }
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Database exception: " . $e->getMessage()]);
}
?>
