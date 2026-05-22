// Home / Available Cars Catalog Page

import React, { useEffect, useState } from 'react';
import { ApiClient } from '../api/client';
import type { Car, User } from '../api/types';

interface HomeProps {
  user: User | null;
  setPage: (page: 'home' | 'login' | 'register' | 'dashboard') => void;
}

export const Home: React.FC<HomeProps> = ({ user, setPage }) => {
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [seatingFilter, setSeatingFilter] = useState<number | 'all'>('all');

  // Booking states scoped by Car ID
  const [selectedDays, setSelectedDays] = useState<{ [carId: number]: number }>({});
  const [startDate, setStartDate] = useState<{ [carId: number]: string }>({});
  const [bookingLoading, setBookingLoading] = useState<{ [carId: number]: boolean }>({});
  const [bookingSuccess, setBookingSuccess] = useState<{ [carId: number]: string }>({});
  const [bookingError, setBookingError] = useState<{ [carId: number]: string }>({});

  const fetchCars = async () => {
    // Defer state updates to a microtask to prevent synchronous cascading renders during mount
    await Promise.resolve();
    setLoading(true);
    setError(null);
    try {
      const data = await ApiClient.getCars();
      setCars(data);
    } catch (err: any) {
      setError(err.message || 'Failed to retrieve available cars.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCars();
  }, []);

  const handleRentCar = async (car: Car) => {
    // 1. If not logged in, redirect to login
    if (!user) {
      setPage('login');
      return;
    }

    // 2. If logged in as agency, show error
    if (user.role === 'agency') {
      setBookingError({ [car.id]: 'Only customers can book available cars. Agencies cannot request rentals.' });
      return;
    }

    const days = selectedDays[car.id] || 1;
    const date = startDate[car.id];

    if (!date) {
      setBookingError({ [car.id]: 'Please select a starting date for the rental.' });
      return;
    }

    // Clear previous feedback
    setBookingError({});
    setBookingSuccess({});
    setBookingLoading({ ...bookingLoading, [car.id]: true });

    try {
      const response = await ApiClient.rentCar(car.id, user.id, date, days);
      setBookingSuccess({ [car.id]: `${response.message || 'Car rented successfully!'} Total cost: $${(car.rent_per_day * days).toFixed(2)}` });

      // Clear inputs
      setStartDate({ ...startDate, [car.id]: '' });
      setSelectedDays({ ...selectedDays, [car.id]: 1 });
    } catch (err: any) {
      setBookingError({ [car.id]: err.message || 'Rental booking failed.' });
    } finally {
      setBookingLoading({ ...bookingLoading, [car.id]: false });
    }
  };

  // Filters logic
  const filteredCars = cars.filter(car => {
    const matchesSearch = car.vehicle_model.toLowerCase().includes(searchQuery.toLowerCase()) ||
      car.vehicle_number.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSeating = seatingFilter === 'all' || car.seating_capacity === seatingFilter;
    return matchesSearch && matchesSeating;
  });

  return (
    <div className="catalog-section" id="catalog-section">
      <div className="catalog-header">
        <div>
          <h1 className="catalog-title" id="catalog-title">Explore Available Cars</h1>
          <p style={{ color: 'hsl(var(--text-muted))', marginTop: '0.25rem' }}>
            Book clean, premium vehicles in seconds. No hidden fees.
          </p>
        </div>

        {/* Filters control */}
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', flex: 1, justifyContent: 'flex-end', maxWidth: '600px' }}>
          <input
            type="text"
            className="form-control"
            placeholder="Search by model or number..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ minWidth: '220px', flex: 1 }}
            id="filter-search"
          />
          <select
            className="form-control"
            value={seatingFilter}
            onChange={(e) => setSeatingFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))}
            style={{ width: '160px' }}
            id="filter-seating"
          >
            <option value="all">All Capacities</option>
            <option value="4">4 Seats</option>
            <option value="5">5 Seats</option>
            <option value="7">7 Seats</option>
            <option value="8">8 Seats</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="alert alert-error" id="catalog-error">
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
          <p style={{ color: 'hsl(var(--text-muted))', fontWeight: 550 }}>Loading available garage...</p>
          <style>{`
            @keyframes rotate { to { transform: rotate(360deg); } }
          `}</style>
        </div>
      ) : filteredCars.length === 0 ? (
        <div className="text-center" style={{ padding: '6rem 0', background: 'hsl(var(--bg-surface-glass))', borderRadius: 'var(--radius-xl)', border: '1px solid hsl(var(--border))' }}>
          <svg
            width="48"
            height="48"
            viewBox="0 0 24 24"
            fill="none"
            stroke="hsl(var(--text-disabled))"
            strokeWidth="1.5"
            style={{ marginBottom: '1rem' }}
          >
            <rect x="2" y="2" width="20" height="20" rx="2.5" />
            <path d="M9 10h.01M15 10h.01M9 15h6" />
          </svg>
          <h3>No Cars Available</h3>
          <p style={{ color: 'hsl(var(--text-muted))', marginTop: '0.25rem' }}>
            We couldn't find any vehicles matching your filter options.
          </p>
          <button className="btn btn-outline btn-sm" style={{ marginTop: '1.25rem' }} onClick={() => { setSearchQuery(''); setSeatingFilter('all'); }}>
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="catalog-grid" id="catalog-grid">
          {filteredCars.map(car => {
            const days = selectedDays[car.id] || 1;
            const sDate = startDate[car.id] || '';
            const isCustomer = user && user.role === 'customer';
            const isAgency = user && user.role === 'agency';

            return (
              <div className="car-card" key={car.id} id={`car-card-${car.id}`}>
                <div className="car-card-img-container">
                  <img
                    src={car.image_url || 'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=600&h=400&q=80'}
                    alt={car.vehicle_model}
                    className="car-card-img"
                    id={`car-image-${car.id}`}
                  />
                </div>
                <div className="car-header">
                  <h3 className="car-model" id={`car-model-${car.id}`}>{car.vehicle_model}</h3>
                  <span className="car-number" id={`car-number-${car.id}`}>{car.vehicle_number}</span>
                </div>

                <div className="car-specs">
                  <div className="spec-item">
                    <span className="spec-label">Seating</span>
                    <span className="spec-val" id={`car-capacity-${car.id}`}>{car.seating_capacity} Person</span>
                  </div>
                  <div className="spec-item">
                    <span className="spec-label">Listed By</span>
                    <span className="spec-val" id={`car-agency-${car.id}`} style={{
                      fontSize: '0.88rem',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}>
                      {car.agency_name}
                    </span>
                  </div>
                </div>

                {/* Booking controls: Only show input blocks to logged in users who are CUSTOMERS */}
                {/* Available for everyone to browse, but inputs visible ONLY for logged-in CUSTOMERS */}
                {isCustomer && (
                  <div className="rent-form" id={`rent-form-${car.id}`}>
                    <div className="form-group" style={{ marginBottom: '1rem' }}>
                      <label className="form-label" htmlFor={`start-date-${car.id}`}>Start Date</label>
                      <input
                        type="date"
                        id={`start-date-${car.id}`}
                        className="form-control"
                        min={new Date().toISOString().split('T')[0]}
                        value={sDate}
                        onChange={(e) => setStartDate({ ...startDate, [car.id]: e.target.value })}
                        onClick={(e) => e.currentTarget.showPicker()}
                        disabled={bookingLoading[car.id]}
                        required
                      />
                    </div>

                    <div className="form-group" style={{ marginBottom: '0.75rem' }}>
                      <label className="form-label" htmlFor={`num-days-${car.id}`}>Rental Duration</label>
                      <select
                        id={`num-days-${car.id}`}
                        className="form-control"
                        value={days}
                        onChange={(e) => setSelectedDays({ ...selectedDays, [car.id]: Number(e.target.value) })}
                        disabled={bookingLoading[car.id]}
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 10, 14, 30].map(d => (
                          <option key={d} value={d}>{d} {d === 1 ? 'Day' : 'Days'}</option>
                        ))}
                      </select>
                    </div>

                    <div className="rent-total">
                      <span style={{ fontSize: '0.85rem', color: 'hsl(var(--text-muted))', fontWeight: 600 }}>Total Cost</span>
                      <strong style={{ fontSize: '1.2rem', color: 'hsl(var(--secondary-hover))' }}>
                        ${(car.rent_per_day * days).toFixed(2)}
                      </strong>
                    </div>
                  </div>
                )}

                {bookingError[car.id] && (
                  <div className="alert alert-error" style={{ fontSize: '0.82rem', padding: '0.6rem 0.8rem', marginTop: '1rem' }}>
                    <span>{bookingError[car.id]}</span>
                  </div>
                )}

                {bookingSuccess[car.id] && (
                  <div className="alert alert-success" style={{ fontSize: '0.82rem', padding: '0.6rem 0.8rem', marginTop: '1rem' }}>
                    <span>{bookingSuccess[car.id]}</span>
                  </div>
                )}

                <div className="car-footer" style={{ marginTop: '1.5rem' }}>
                  <div className="car-price">
                    <span className="price-num" id={`car-rent-${car.id}`}>${car.rent_per_day.toFixed(2)}</span>
                    <span className="price-unit">/ day</span>
                  </div>

                  {/* Rent Car button is shown to everyone. 
                      If not logged in, clicking it redirects to login. 
                      If logged in as agency, they cannot book (button is disabled or triggers a message). 
                      Only customer can rent successfully */}
                  {isAgency ? (
                    <button
                      className="btn btn-outline"
                      style={{ flex: 1, padding: '0.65rem 1rem' }}
                      disabled
                      title="Rental agencies cannot rent cars."
                    >
                      Agency Portal
                    </button>
                  ) : (
                    <button
                      className="btn btn-primary"
                      style={{ flex: 1, padding: '0.65rem 1rem' }}
                      onClick={() => handleRentCar(car)}
                      disabled={bookingLoading[car.id]}
                      id={`btn-rent-car-${car.id}`}
                    >
                      {bookingLoading[car.id] ? 'Processing...' : user ? 'Rent Car' : 'Login to Rent'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
