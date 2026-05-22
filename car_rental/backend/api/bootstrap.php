<?php
// Central Bootstrap Module for PHP backend APIs

// 1. Unified CORS Permissions
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Authorization, X-Requested-With");

// 2. Automate OPTIONS preflight handling
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// 3. Central core file inclusions
require_once __DIR__ . "/../config/database.php";
require_once __DIR__ . "/auth.php";

// 4. Initialize and validate Database Connection
$database = new Database();
$db = $database->getConnection();

if (!$db) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Database connection failed."]);
    exit();
}

/**
 * Restricts request handling to explicitly permitted HTTP methods.
 */
function restrictMethod($allowedMethods) {
    if (!in_array($_SERVER['REQUEST_METHOD'], $allowedMethods)) {
        http_response_code(405);
        echo json_encode(["status" => "error", "message" => "Method not allowed. Only " . implode(', ', $allowedMethods) . " accepted."]);
        exit();
    }
}

/**
 * Safely parses and validates incoming JSON request body payload.
 */
function getJsonPayload() {
    $data = json_decode(file_get_contents("php://input"));
    if (!$data) {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Bad request. Invalid or missing JSON payload."]);
        exit();
    }
    return $data;
}
