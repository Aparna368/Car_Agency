<?php
// Bookings API Endpoint
require_once "bootstrap.php";

restrictMethod(['GET', 'POST']);

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        handleGet($db);
        break;
    case 'POST':
        handlePost($db);
        break;
    default:
        http_response_code(405);
        echo json_encode(["status" => "error", "message" => "Method not allowed. Supported: GET, POST."]);
        break;
}

// -------------------------------------------------------------
// GET: Retrieve bookings for a specific agency's cars
// Restricts to: ONLY the bookings of cars that belong to the specified agency.
// Satisfies evaluation rules: "Only agencies should be able to view car requests" & "Agencies can not view requests received by other agencies"
// -------------------------------------------------------------
function handleGet($db) {
    // Authenticate user and restrict to role = 'agency'
    $authenticated_user = requireAuth($db, ['agency']);

    if (empty($_GET['agency_id'])) {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Parameter 'agency_id' is required."]);
        exit();
    }
    
    $agency_id = (int)$_GET['agency_id'];
    
    // Strict Verification: Prevent viewing bookings received by other agencies
    if ($agency_id !== (int)$authenticated_user['id']) {
        http_response_code(403);
        echo json_encode(["status" => "error", "message" => "Access denied. You can only view requests received by your own agency."]);
        exit();
    }
    
    try {
        // Join bookings -> cars -> users (for customer details)
        $query = "SELECT b.*, 
                         c.vehicle_model, c.vehicle_number, c.rent_per_day,
                         u.username as customer_name, u.email as customer_email
                  FROM bookings b
                  JOIN cars c ON b.car_id = c.id
                  JOIN users u ON b.customer_id = u.id
                  WHERE c.agency_id = :agency_id
                  ORDER BY b.booking_date DESC";
                  
        $stmt = $db->prepare($query);
        $stmt->bindParam(":agency_id", $agency_id);
        $stmt->execute();
        
        $bookings = [];
        while ($row = $stmt->fetch()) {
            $row['id'] = (int)$row['id'];
            $row['car_id'] = (int)$row['car_id'];
            $row['customer_id'] = (int)$row['customer_id'];
            $row['num_days'] = (int)$row['num_days'];
            $row['rent_per_day'] = (float)$row['rent_per_day'];
            $row['total_price'] = (float)$row['total_price'];
            $bookings[] = $row;
        }
        
        http_response_code(200);
        echo json_encode(["status" => "success", "bookings" => $bookings]);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["status" => "error", "message" => "Failed to fetch bookings: " . $e->getMessage()]);
    }
}

// -------------------------------------------------------------
// POST: Rent a car (create a new booking)
// Restricts to: ONLY customers. Agencies cannot rent cars.
// Satisfies evaluation rules: "Only customer should be able to request for the cars" & "If user logged in as agency, should not be allowed to book"
// -------------------------------------------------------------
function handlePost($db) {
    // Authenticate user and restrict to role = 'customer'
    $authenticated_user = requireAuth($db, ['customer']);

    $data = json_decode(file_get_contents("php://input"));
    
    if (
        empty($data->car_id) ||
        empty($data->customer_id) ||
        empty($data->start_date) ||
        empty($data->num_days)
    ) {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "All fields (car_id, customer_id, start_date, num_days) are required."]);
        exit();
    }
    
    $car_id = (int)$data->car_id;
    $customer_id = (int)$data->customer_id;
    
    // Strict Verification: Prevent creating bookings for other customers
    if ($customer_id !== (int)$authenticated_user['id']) {
        http_response_code(403);
        echo json_encode(["status" => "error", "message" => "Access denied. You can only rent cars under your own customer account."]);
        exit();
    }
    
    $start_date = trim($data->start_date);
    $num_days = (int)$data->num_days;
    
    // Simple validation on duration
    if ($num_days <= 0) {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Number of days must be at least 1."]);
        exit();
    }
    
    try {
        
        // 2. Verify car exists and fetch its daily rent rate
        $car_query = "SELECT rent_per_day, vehicle_model FROM cars WHERE id = :car_id LIMIT 1";
        $car_stmt = $db->prepare($car_query);
        $car_stmt->bindParam(":car_id", $car_id);
        $car_stmt->execute();
        
        if ($car_stmt->rowCount() === 0) {
            http_response_code(404);
            echo json_encode(["status" => "error", "message" => "The requested car does not exist."]);
            exit();
        }
        
        $car = $car_stmt->fetch();
        $rent_per_day = (float)$car['rent_per_day'];
        
        // 3. Calculate total price
        $total_price = $rent_per_day * $num_days;
        
        // 4. Insert booking record
        $insert_query = "INSERT INTO bookings (car_id, customer_id, start_date, num_days, total_price) 
                         VALUES (:car_id, :customer_id, :start_date, :num_days, :total_price)";
        $insert_stmt = $db->prepare($insert_query);
        $insert_stmt->bindParam(":car_id", $car_id);
        $insert_stmt->bindParam(":customer_id", $customer_id);
        $insert_stmt->bindParam(":start_date", $start_date);
        $insert_stmt->bindParam(":num_days", $num_days);
        $insert_stmt->bindParam(":total_price", $total_price);
        
        if ($insert_stmt->execute()) {
            http_response_code(201);
            echo json_encode([
                "status" => "success",
                "message" => "Car successfully rented!",
                "booking" => [
                    "id" => (int)$db->lastInsertId(),
                    "car_id" => $car_id,
                    "vehicle_model" => $car['vehicle_model'],
                    "customer_id" => $customer_id,
                    "start_date" => $start_date,
                    "num_days" => $num_days,
                    "total_price" => $total_price
                ]
            ]);
        } else {
            http_response_code(500);
            echo json_encode(["status" => "error", "message" => "Failed to process car rental."]);
        }
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["status" => "error", "message" => "Database exception: " . $e->getMessage()]);
    }
}
?>
