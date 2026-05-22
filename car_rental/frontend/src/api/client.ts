// Unified API Client
import { API_BASE_URL } from "./config";
import type { Car, Booking } from "./types";

const getAuthHeaders = (): Record<string, string> => {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  const token = localStorage.getItem("token");
  if (token) {
    headers["X-Authorization"] = `Bearer ${token}`;
  }
  return headers;
};

// API Client interface matching PHP backend responses
export const ApiClient = {
  // 1. REGISTER
  register: async (
    username: string,
    email: string,
    password: string,
    role: "customer" | "agency",
  ): Promise<any> => {
    const response = await fetch(`${API_BASE_URL}/register.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, email, password, role }),
    });

    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.message || "Registration failed.");
    }

    // Save token if returned
    if (result.token) {
      localStorage.setItem("token", result.token);
    }

    return result;
  },

  // 2. LOGIN
  login: async (login: string, password: string): Promise<any> => {
    const response = await fetch(`${API_BASE_URL}/login.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ login, password }),
    });

    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.message || "Login failed.");
    }

    // Save token if returned
    if (result.token) {
      localStorage.setItem("token", result.token);
    }

    return result;
  },

  // 3. GET CARS
  getCars: async (): Promise<Car[]> => {
    const response = await fetch(`${API_BASE_URL}/cars.php`);
    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.message || "Failed to fetch cars.");
    }
    return result.cars || [];
  },

  // 4. ADD CAR
  addCar: async (
    agency_id: number,
    vehicle_model: string,
    vehicle_number: string,
    seating_capacity: number,
    rent_per_day: number,
    image_url?: string,
  ): Promise<any> => {
    const response = await fetch(`${API_BASE_URL}/cars.php`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({
        agency_id,
        vehicle_model,
        vehicle_number,
        seating_capacity,
        rent_per_day,
        image_url,
      }),
    });

    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.message || "Failed to add car.");
    }
    return result;
  },

  // 5. EDIT CAR
  editCar: async (
    car_id: number,
    agency_id: number,
    vehicle_model: string,
    vehicle_number: string,
    seating_capacity: number,
    rent_per_day: number,
    image_url?: string,
  ): Promise<any> => {
    const response = await fetch(`${API_BASE_URL}/cars.php`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify({
        car_id,
        agency_id,
        vehicle_model,
        vehicle_number,
        seating_capacity,
        rent_per_day,
        image_url,
      }),
    });

    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.message || "Failed to edit car.");
    }
    return result;
  },

  // 6. GET BOOKINGS FOR AGENCY
  getBookings: async (agency_id: number): Promise<Booking[]> => {
    const response = await fetch(
      `${API_BASE_URL}/bookings.php?agency_id=${agency_id}`,
      {
        headers: getAuthHeaders(),
      },
    );
    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.message || "Failed to fetch bookings.");
    }
    return result.bookings || [];
  },

  // 7. RENT A CAR
  rentCar: async (
    car_id: number,
    customer_id: number,
    start_date: string,
    num_days: number,
  ): Promise<any> => {
    const response = await fetch(`${API_BASE_URL}/bookings.php`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ car_id, customer_id, start_date, num_days }),
    });

    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.message || "Failed to book car.");
    }
    return result;
  },
};
export type { Car, Booking };
