export interface User {
  id: number;
  username: string;
  email: string;
  role: 'customer' | 'agency';
  password?: string;
}

export interface Car {
  id: number;
  agency_id: number;
  vehicle_model: string;
  vehicle_number: string;
  seating_capacity: number;
  rent_per_day: number;
  image_url?: string;
  agency_name?: string;
  agency_email?: string;
}

export interface Booking {
  id: number;
  car_id: number;
  customer_id: number;
  start_date: string;
  num_days: number;
  total_price: number;
  booking_date: string;
  vehicle_model?: string;
  vehicle_number?: string;
  rent_per_day?: number;
  customer_name?: string;
  customer_email?: string;
}
