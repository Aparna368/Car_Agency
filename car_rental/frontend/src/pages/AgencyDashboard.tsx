// Agency Dashboard Page
// SDE Web Assignment

import React, { useEffect, useState } from 'react';
import { ApiClient } from '../api/client';
import type { Car, Booking } from '../api/client';
import type { User } from '../api/types';

const STOCK_CAR_IMAGES = [
  {
    id: 'tesla',
    name: 'Tesla Model 3',
    url: 'https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=600&h=400&q=80'
  },
  {
    id: 'suv',
    name: 'Toyota Fortuner',
    url: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=600&h=400&q=80'
  },
  {
    id: 'bmw',
    name: 'BMW Sedan',
    url: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=600&h=400&q=80'
  },
  {
    id: 'hatchback',
    name: 'Hyundai i20',
    url: 'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=600&h=400&q=80'
  },
  {
    id: 'honda',
    name: 'Honda Civic',
    url: 'https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?auto=format&fit=crop&w=600&h=400&q=80'
  },
  {
    id: 'porsche',
    name: 'Porsche 911',
    url: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=600&h=400&q=80'
  },
  {
    id: 'mercedes',
    name: 'Mercedes-Benz',
    url: 'https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=600&h=400&q=80'
  },
  {
    id: 'jeep',
    name: 'Jeep Wrangler',
    url: 'https://images.unsplash.com/photo-1532581291347-9c39cf10a73c?auto=format&fit=crop&w=600&h=400&q=80'
  }
];

interface AgencyDashboardProps {
  user: User | null;
  setPage: (page: 'home' | 'login' | 'register' | 'dashboard') => void;
}

export const AgencyDashboard: React.FC<AgencyDashboardProps> = ({ user, setPage }) => {
  // Security Redirect: only allow logged in agencies
  useEffect(() => {
    if (!user || user.role !== 'agency') {
      setPage('home');
    }
  }, [user, setPage]);

  const [myCars, setMyCars] = useState<Car[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [selectedCarId, setSelectedCarId] = useState<number | null>(null);

  // Form Fields
  const [vehicleModel, setVehicleModel] = useState('');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [seatingCapacity, setSeatingCapacity] = useState<number>(5);
  const [rentPerDay, setRentPerDay] = useState<number>(50);
  const [selectedImageUrl, setSelectedImageUrl] = useState<string>('');

  const loadDashboardData = async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      // Fetch all cars and filter for current agency
      const allCars = await ApiClient.getCars();
      const filteredCars = allCars.filter(c => c.agency_id === user.id);
      setMyCars(filteredCars);

      // Fetch bookings for this agency
      const bookingsData = await ApiClient.getBookings(user.id);
      setBookings(bookingsData);
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard statistics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [user]);

  const openAddModal = () => {
    setModalMode('add');
    setSelectedCarId(null);
    setVehicleModel('');
    setVehicleNumber('');
    setSeatingCapacity(5);
    setRentPerDay(50);
    // Pre-select a random premium stock image URL by default
    setSelectedImageUrl(STOCK_CAR_IMAGES[Math.floor(Math.random() * STOCK_CAR_IMAGES.length)].url);
    setError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (car: Car) => {
    setModalMode('edit');
    setSelectedCarId(car.id);
    setVehicleModel(car.vehicle_model);
    setVehicleNumber(car.vehicle_number);
    setSeatingCapacity(car.seating_capacity);
    setRentPerDay(car.rent_per_day);
    setSelectedImageUrl(car.image_url || STOCK_CAR_IMAGES[0].url);
    setError(null);
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setError(null);
    setSuccess(null);

    // Validations
    if (!vehicleModel.trim() || !vehicleNumber.trim()) {
      setError('Please fill in all vehicle parameters.');
      return;
    }

    if (seatingCapacity <= 0 || rentPerDay <= 0) {
      setError('Capacity and daily rent rates must be positive values.');
      return;
    }

    setActionLoading(true);
    try {
      if (modalMode === 'add') {
        const result = await ApiClient.addCar(
          user.id,
          vehicleModel.trim(),
          vehicleNumber.trim(),
          seatingCapacity,
          rentPerDay,
          selectedImageUrl
        );
        setSuccess(result.message || 'Vehicle added to garage database!');
      } else {
        if (selectedCarId === null) return;
        const result = await ApiClient.editCar(
          selectedCarId,
          user.id,
          vehicleModel.trim(),
          vehicleNumber.trim(),
          seatingCapacity,
          rentPerDay,
          selectedImageUrl
        );
        setSuccess(result.message || 'Vehicle specs successfully updated!');
      }

      setIsModalOpen(false);
      await loadDashboardData(); // Refresh list
    } catch (err: any) {
      setError(err.message || 'Failed to complete vehicle operation.');
    } finally {
      setActionLoading(false);
    }
  };

  if (!user || user.role !== 'agency') {
    return null;
  }

  return (
    <div className="dashboard-container" id="dashboard-container">
      {/* Dashboard Top Header */}
      <div className="dashboard-header" id="dashboard-header">
        <div>
          <h1 style={{ fontWeight: 800, fontSize: '2.2rem', letterSpacing: '-0.8px' }}>
            Agency Operations
          </h1>
          <p style={{ color: 'hsl(var(--text-muted))', marginTop: '0.2rem' }}>
            Manage listings, adjust pricing, and track incoming customer rentals.
          </p>
        </div>
        <button 
          className="btn btn-primary" 
          onClick={openAddModal}
          id="btn-add-car-trigger"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Add New Vehicle
        </button>
      </div>

      {success && (
        <div className="alert alert-success" id="dashboard-success">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
          </svg>
          <span>{success}</span>
        </div>
      )}

      {error && !isModalOpen && (
        <div className="alert alert-error" id="dashboard-error">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="text-center" style={{ padding: '6rem 0' }}>
          <div style={{
            width: '40px',
            height: '40px',
            border: '3px solid hsl(var(--border))',
            borderTopColor: 'hsl(var(--primary))',
            borderRadius: '50%',
            animation: 'scaleUp 1s infinite linear, rotate 0.8s infinite linear',
            margin: '0 auto 1rem'
          }}></div>
          <p style={{ color: 'hsl(var(--text-muted))', fontWeight: 550 }}>Fetching operations board...</p>
        </div>
      ) : (
        <div className="dashboard-grid">
          {/* Left Column: List of own vehicles */}
          <div className="table-container" id="dashboard-fleet-card">
            <div className="table-title flex-between">
              <span>Your Listed Fleet ({myCars.length})</span>
            </div>

            {myCars.length === 0 ? (
              <div style={{ padding: '4rem 2rem' }} className="text-center">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="hsl(var(--text-disabled))" strokeWidth="1.5" style={{ marginBottom: '1rem' }}>
                  <circle cx="12" cy="12" r="10"/><path d="M12 8v8M8 12h8"/>
                </svg>
                <h4 style={{ color: 'hsl(var(--text-muted))' }}>No vehicles listed yet</h4>
                <p style={{ fontSize: '0.88rem', color: 'hsl(var(--text-disabled))', marginTop: '0.2rem' }}>
                  Click "Add New Vehicle" at the top to list your first rental car.
                </p>
              </div>
            ) : (
              <table className="premium-table" id="dashboard-fleet-table">
                <thead>
                  <tr>
                    <th>Model</th>
                    <th>Plate Number</th>
                    <th>Capacity</th>
                    <th>Rent/Day</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {myCars.map(car => (
                    <tr key={car.id} id={`fleet-car-row-${car.id}`}>
                      <td style={{ fontWeight: 600 }}>{car.vehicle_model}</td>
                      <td>
                        <span className="car-number" style={{ fontSize: '0.78rem' }}>{car.vehicle_number}</span>
                      </td>
                      <td>{car.seating_capacity} Seats</td>
                      <td style={{ color: 'hsl(var(--secondary-hover))', fontWeight: 700 }}>
                        ${car.rent_per_day.toFixed(2)}
                      </td>
                      <td>
                        <button 
                          className="btn btn-outline btn-sm" 
                          onClick={() => openEditModal(car)}
                          id={`btn-edit-car-${car.id}`}
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                            <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4Z" />
                          </svg>
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Right Column: Customer Rentals Booked Cars Page */}
          {/* Evaluation says: "Only agencies should be able to view car requests" & "Agencies can not view requests received by other agencies" */}
          <div className="table-container" id="dashboard-bookings-card">
            <div className="table-title">
              <span>Active Customer Bookings ({bookings.length})</span>
            </div>

            {bookings.length === 0 ? (
              <div style={{ padding: '4rem 2rem' }} className="text-center">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="hsl(var(--text-disabled))" strokeWidth="1.5" style={{ marginBottom: '1rem' }}>
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" />
                </svg>
                <h4 style={{ color: 'hsl(var(--text-muted))' }}>No active bookings</h4>
                <p style={{ fontSize: '0.88rem', color: 'hsl(var(--text-disabled))', marginTop: '0.2rem' }}>
                  Your vehicles will appear here once booked by clients.
                </p>
              </div>
            ) : (
              <div style={{ maxHeight: '500px', overflowY: 'auto' }}>
                <table className="premium-table" id="dashboard-bookings-table">
                  <thead>
                    <tr>
                      <th>Customer Details</th>
                      <th>Vehicle Spec</th>
                      <th>Schedule</th>
                      <th>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map(b => (
                      <tr key={b.id} id={`booking-row-${b.id}`}>
                        <td>
                          <div style={{ fontWeight: 600 }}>{b.customer_name}</div>
                          <div style={{ fontSize: '0.78rem', color: 'hsl(var(--text-disabled))' }}>{b.customer_email}</div>
                        </td>
                        <td>
                          <div style={{ fontWeight: 550 }}>{b.vehicle_model}</div>
                          <div style={{ fontSize: '0.78rem', color: 'hsl(var(--text-disabled))' }}>{b.vehicle_number}</div>
                        </td>
                        <td>
                          <div style={{ fontWeight: 600 }}>{b.start_date}</div>
                          <div style={{ fontSize: '0.78rem', color: 'hsl(var(--text-disabled))' }}>{b.num_days} {b.num_days === 1 ? 'day' : 'days'}</div>
                        </td>
                        <td style={{ color: 'hsl(var(--secondary-hover))', fontWeight: 800 }}>
                          ${b.total_price.toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal Dialog for Add / Edit car details */}
      {isModalOpen && (
        <div className="modal-overlay" id="dashboard-modal-overlay">
          <div className="modal-content" id="dashboard-modal-content">
            <button className="modal-close" onClick={() => setIsModalOpen(false)} id="modal-close-btn">&times;</button>
            <h3 className="modal-title" id="modal-title">
              {modalMode === 'add' ? 'Register New Fleet Car' : 'Edit Car Details'}
            </h3>

            {error && (
              <div className="alert alert-error" style={{ fontSize: '0.85rem', padding: '0.6rem 0.8rem' }} id="modal-error">
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleFormSubmit} id="modal-form">
              <div className="form-group">
                <label className="form-label" htmlFor="car-model-input">Vehicle Model</label>
                <input 
                  type="text" 
                  className="form-control" 
                  id="car-model-input"
                  placeholder="e.g. Tesla Model 3"
                  value={vehicleModel}
                  onChange={(e) => setVehicleModel(e.target.value)}
                  disabled={actionLoading}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="car-number-input">Vehicle License Number</label>
                <input 
                  type="text" 
                  className="form-control" 
                  id="car-number-input"
                  placeholder="e.g. KA-01-MJ-1234"
                  value={vehicleNumber}
                  onChange={(e) => setVehicleNumber(e.target.value)}
                  disabled={actionLoading}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="car-capacity-input">Seating Capacity</label>
                <select 
                  className="form-control" 
                  id="car-capacity-input"
                  value={seatingCapacity}
                  onChange={(e) => setSeatingCapacity(Number(e.target.value))}
                  disabled={actionLoading}
                >
                  <option value="2">2 Seater</option>
                  <option value="4">4 Seater</option>
                  <option value="5">5 Seater</option>
                  <option value="7">7 Seater</option>
                  <option value="8">8 Seater</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="car-rent-input">Rent Rate Per Day ($)</label>
                <input 
                  type="number" 
                  className="form-control" 
                  id="car-rent-input"
                  placeholder="Rate per 24 hours"
                  value={rentPerDay}
                  onChange={(e) => setRentPerDay(Number(e.target.value))}
                  disabled={actionLoading}
                  min="5"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Select Premium Car Image</label>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))',
                  gap: '0.6rem',
                  marginTop: '0.25rem',
                  padding: '0.5rem',
                  background: 'hsl(var(--bg-base) / 0.4)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid hsl(var(--border))'
                }}>
                  {STOCK_CAR_IMAGES.map((img) => (
                    <div 
                      key={img.id}
                      onClick={() => setSelectedImageUrl(img.url)}
                      style={{
                        border: selectedImageUrl === img.url ? '2px solid hsl(var(--primary))' : '1px solid hsl(var(--border))',
                        borderRadius: 'var(--radius-md)',
                        overflow: 'hidden',
                        cursor: 'pointer',
                        aspectRatio: '3/2',
                        position: 'relative',
                        transition: 'all 0.2s ease',
                        transform: selectedImageUrl === img.url ? 'scale(1.05)' : 'none',
                        boxShadow: selectedImageUrl === img.url ? '0 0 10px hsl(var(--primary) / 0.4)' : 'none'
                      }}
                      title={img.name}
                    >
                      <img 
                        src={img.url} 
                        alt={img.name} 
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                      />
                      {selectedImageUrl === img.url && (
                        <div style={{
                          position: 'absolute',
                          top: '2px',
                          right: '2px',
                          background: 'hsl(var(--primary))',
                          color: '#fff',
                          borderRadius: '50%',
                          width: '16px',
                          height: '16px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '10px',
                          fontWeight: 'bold',
                          boxShadow: '0 1px 3px rgba(0,0,0,0.5)'
                        }}>✓</div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                <button 
                  type="button" 
                  className="btn btn-outline" 
                  style={{ flex: 1 }} 
                  onClick={() => setIsModalOpen(false)}
                  disabled={actionLoading}
                  id="btn-modal-cancel"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary" 
                  style={{ flex: 1 }}
                  disabled={actionLoading}
                  id="btn-modal-submit"
                >
                  {actionLoading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
