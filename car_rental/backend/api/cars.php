<?php
// Cars API Endpoint
require_once "bootstrap.php";

restrictMethod(['GET', 'POST', 'PUT']);

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        handleGet($db);
        break;
    case 'POST':
        handlePost($db);
        break;
    case 'PUT':
        handlePut($db);
        break;
    default:
        http_response_code(405);
        echo json_encode(["status" => "error", "message" => "Method not allowed. Supported: GET, POST, PUT."]);
        break;
}

// -------------------------------------------------------------
// GET: Fetch all available cars (visible to everyone)
// -------------------------------------------------------------
function handleGet($db) {
    try {
        $query = "SELECT c.*, u.username as agency_name, u.email as agency_email 
                  FROM cars c 
                  JOIN users u ON c.agency_id = u.id 
                  ORDER BY c.created_at DESC";
        $stmt = $db->prepare($query);
        $stmt->execute();
        
        $cars = [];
        while ($row = $stmt->fetch()) {
            $row['id'] = (int)$row['id'];
            $row['agency_id'] = (int)$row['agency_id'];
            $row['seating_capacity'] = (int)$row['seating_capacity'];
            $row['rent_per_day'] = (float)$row['rent_per_day'];
            $cars[] = $row;
        }
        
        http_response_code(200);
        echo json_encode(["status" => "success", "cars" => $cars]);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["status" => "error", "message" => "Failed to fetch cars: " . $e->getMessage()]);
    }
}

// -------------------------------------------------------------
// POST: Add a new car (restricted to agencies)
// -------------------------------------------------------------
function handlePost($db) {
    // Authenticate user and restrict to role = 'agency'
    $authenticated_user = requireAuth($db, ['agency']);
    
    $data = json_decode(file_get_contents("php://input"));
    
    if (
        empty($data->agency_id) ||
        empty($data->vehicle_model) ||
        empty($data->vehicle_number) ||
        empty($data->seating_capacity) ||
        empty($data->rent_per_day)
    ) {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "All fields (agency_id, vehicle_model, vehicle_number, seating_capacity, rent_per_day) are required."]);
        exit();
    }
    
    $agency_id = (int)$data->agency_id;
    
    // Strict Verification: Prevent creating listings for other agencies
    if ($agency_id !== (int)$authenticated_user['id']) {
        http_response_code(403);
        echo json_encode(["status" => "error", "message" => "Access denied. You can only add cars under your own agency account."]);
        exit();
    }
    
    $vehicle_model = trim($data->vehicle_model);
    $vehicle_number = trim($data->vehicle_number);
    $seating_capacity = (int)$data->seating_capacity;
    $rent_per_day = (float)$data->rent_per_day;
    $image_url = !empty($data->image_url) ? trim($data->image_url) : 'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=600&h=400&q=80';
    
    try {
        // 1. Check if vehicle number already exists
        $car_query = "SELECT id FROM cars WHERE vehicle_number = :vehicle_number LIMIT 1";
        $car_stmt = $db->prepare($car_query);
        $car_stmt->bindParam(":vehicle_number", $vehicle_number);
        $car_stmt->execute();
        
        if ($car_stmt->rowCount() > 0) {
            http_response_code(400);
            echo json_encode(["status" => "error", "message" => "A vehicle with this vehicle number already exists."]);
            exit();
        }
        
        // 3. Insert the new car
        $insert_query = "INSERT INTO cars (agency_id, vehicle_model, vehicle_number, seating_capacity, rent_per_day, image_url) 
                         VALUES (:agency_id, :vehicle_model, :vehicle_number, :seating_capacity, :rent_per_day, :image_url)";
        $insert_stmt = $db->prepare($insert_query);
        $insert_stmt->bindParam(":agency_id", $agency_id);
        $insert_stmt->bindParam(":vehicle_model", $vehicle_model);
        $insert_stmt->bindParam(":vehicle_number", $vehicle_number);
        $insert_stmt->bindParam(":seating_capacity", $seating_capacity);
        $insert_stmt->bindParam(":rent_per_day", $rent_per_day);
        $insert_stmt->bindParam(":image_url", $image_url);
        
        if ($insert_stmt->execute()) {
            http_response_code(201);
            echo json_encode([
                "status" => "success", 
                "message" => "Car added successfully.",
                "car" => [
                    "id" => (int)$db->lastInsertId(),
                    "agency_id" => $agency_id,
                    "vehicle_model" => $vehicle_model,
                    "vehicle_number" => $vehicle_number,
                    "seating_capacity" => $seating_capacity,
                    "rent_per_day" => $rent_per_day,
                    "image_url" => $image_url
                ]
            ]);
        } else {
            http_response_code(500);
            echo json_encode(["status" => "error", "message" => "Failed to add new car."]);
        }
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["status" => "error", "message" => "Database exception: " . $e->getMessage()]);
    }
}

// -------------------------------------------------------------
// PUT: Edit car details (restricted to the owner agency)
// -------------------------------------------------------------
function handlePut($db) {
    // Authenticate user and restrict to role = 'agency'
    $authenticated_user = requireAuth($db, ['agency']);

    $data = json_decode(file_get_contents("php://input"));
    
    if (
        empty($data->car_id) ||
        empty($data->agency_id) ||
        empty($data->vehicle_model) ||
        empty($data->vehicle_number) ||
        empty($data->seating_capacity) ||
        empty($data->rent_per_day)
    ) {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "All fields (car_id, agency_id, vehicle_model, vehicle_number, seating_capacity, rent_per_day) are required."]);
        exit();
    }
    
    $car_id = (int)$data->car_id;
    $agency_id = (int)$data->agency_id;
    
    // Strict Verification: Make sure they are not editing listings for other agencies
    if ($agency_id !== (int)$authenticated_user['id']) {
        http_response_code(403);
        echo json_encode(["status" => "error", "message" => "Access denied. You can only edit cars using your own agency account."]);
        exit();
    }
    
    $vehicle_model = trim($data->vehicle_model);
    $vehicle_number = trim($data->vehicle_number);
    $seating_capacity = (int)$data->seating_capacity;
    $rent_per_day = (float)$data->rent_per_day;
    $image_url = !empty($data->image_url) ? trim($data->image_url) : 'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=600&h=400&q=80';
    
    try {
        // 1. Fetch car to verify ownership
        $car_query = "SELECT agency_id FROM cars WHERE id = :car_id LIMIT 1";
        $car_stmt = $db->prepare($car_query);
        $car_stmt->bindParam(":car_id", $car_id);
        $car_stmt->execute();
        
        if ($car_stmt->rowCount() === 0) {
            http_response_code(404);
            echo json_encode(["status" => "error", "message" => "Car not found."]);
            exit();
        }
        
        $car = $car_stmt->fetch();
        if ((int)$car['agency_id'] !== $agency_id) {
            http_response_code(403);
            echo json_encode(["status" => "error", "message" => "Access denied: You are not authorized to edit this car."]);
            exit();
        }
        
        // 2. Check if vehicle number already exists under a DIFFERENT car
        $num_query = "SELECT id FROM cars WHERE vehicle_number = :vehicle_number AND id != :car_id LIMIT 1";
        $num_stmt = $db->prepare($num_query);
        $num_stmt->bindParam(":vehicle_number", $vehicle_number);
        $num_stmt->bindParam(":car_id", $car_id);
        $num_stmt->execute();
        
        if ($num_stmt->rowCount() > 0) {
            http_response_code(400);
            echo json_encode(["status" => "error", "message" => "Another vehicle with this vehicle number already exists."]);
            exit();
        }
        
        // 3. Update the car
        $update_query = "UPDATE cars SET 
                            vehicle_model = :vehicle_model, 
                            vehicle_number = :vehicle_number, 
                            seating_capacity = :seating_capacity, 
                            rent_per_day = :rent_per_day,
                            image_url = :image_url 
                         WHERE id = :car_id";
        $update_stmt = $db->prepare($update_query);
        $update_stmt->bindParam(":vehicle_model", $vehicle_model);
        $update_stmt->bindParam(":vehicle_number", $vehicle_number);
        $update_stmt->bindParam(":seating_capacity", $seating_capacity);
        $update_stmt->bindParam(":rent_per_day", $rent_per_day);
        $update_stmt->bindParam(":image_url", $image_url);
        $update_stmt->bindParam(":car_id", $car_id);
        
        if ($update_stmt->execute()) {
            http_response_code(200);
            echo json_encode([
                "status" => "success", 
                "message" => "Car updated successfully.",
                "car" => [
                    "id" => $car_id,
                    "agency_id" => $agency_id,
                    "vehicle_model" => $vehicle_model,
                    "vehicle_number" => $vehicle_number,
                    "seating_capacity" => $seating_capacity,
                    "rent_per_day" => $rent_per_day,
                    "image_url" => $image_url
                ]
            ]);
        } else {
            http_response_code(500);
            echo json_encode(["status" => "error", "message" => "Failed to update car details."]);
        }
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["status" => "error", "message" => "Database exception: " . $e->getMessage()]);
    }
}
?>
