-- ============================================================================
-- ServiceConnect — Seed Data for MySQL 8.x
-- ============================================================================
USE serviceconnect_db;

INSERT INTO users (id, name, email, password, phone, role, city, status) VALUES
  (1, 'Arjun Karthik', 'customer@serviceconnect.in', 'password123', '+91 98401 11223', 'CUSTOMER', 'Chennai', 'ACTIVE'),
  (2, 'Priya Menon', 'priya@serviceconnect.in', 'password123', '+91 98402 44556', 'CUSTOMER', 'Chennai', 'ACTIVE'),
  (3, 'Suresh Kumar', 'provider@serviceconnect.in', 'password123', '+91 98840 77889', 'PROVIDER', 'Chennai', 'ACTIVE'),
  (4, 'Vikram Electricals', 'vikram@serviceconnect.in', 'password123', '+91 97909 33445', 'PROVIDER', 'Chennai', 'ACTIVE'),
  (5, 'Ramesh Plumbing Co.', 'ramesh@serviceconnect.in', 'password123', '+91 99400 22334', 'PROVIDER', 'Chennai', 'ACTIVE'),
  (6, 'Sparkle Home Care', 'sparkle@serviceconnect.in', 'password123', '+91 96001 55667', 'PROVIDER', 'Chennai', 'ACTIVE'),
  (7, 'CoolAir Tech Experts', 'coolair@serviceconnect.in', 'password123', '+91 98412 88990', 'PROVIDER', 'Chennai', 'ACTIVE'),
  (8, 'Anand Admin', 'admin@serviceconnect.in', 'password123', '+91 90000 00001', 'ADMIN', 'Chennai', 'ACTIVE');

INSERT INTO categories (id, name, icon, description, active) VALUES
  (1, 'Electrician', '⚡', 'Wiring, switchboards, inverter setup, fan & lighting repairs.', TRUE),
  (2, 'Plumber', '🔧', 'Leak fixes, pipe fittings, bathroom & kitchen tap installations.', TRUE),
  (3, 'Home Cleaning', '✨', 'Deep house cleaning, sofa shampooing, kitchen & bath sanitization.', TRUE),
  (4, 'AC & Appliance', '❄️', 'AC gas refill, split AC servicing, washing machine & fridge repair.', TRUE),
  (5, 'Carpentry', '🪚', 'Furniture assembly, door hinges, modular wardrobe & lock repairs.', TRUE),
  (6, 'Painting', '🎨', 'Interior & exterior wall painting, waterproofing and texture finishes.', TRUE);

INSERT INTO providers (id, user_id, category_id, bio, experience_years, city, area, available, working_hours, approval_status, verified, completed_jobs, rating_avg, review_count) VALUES
  (101, 3, 1, 'Licensed master electrician with 9+ years handling home rewiring, MCB panels, and inverter installations safely.', 9, 'Chennai', 'Adyar & Velachery', TRUE, '08:00 AM – 08:00 PM', 'APPROVED', TRUE, 142, 4.9, 2),
  (102, 4, 1, 'Fast diagnostics for short circuits, smart home switches, ceiling fans, and emergency power restoration.', 6, 'Chennai', 'Anna Nagar & Kilpauk', TRUE, '09:00 AM – 09:00 PM', 'APPROVED', TRUE, 94, 4.6, 1),
  (103, 5, 2, 'Specialized in concealed pipe leak detection, motor pump servicing, and bathroom fixture upgrades.', 8, 'Chennai', 'T. Nagar & Mylapore', TRUE, '07:30 AM – 07:30 PM', 'APPROVED', TRUE, 118, 4.8, 1),
  (104, 6, 3, 'Eco-friendly deep cleaning team for 1BHK–4BHK apartments, kitchen degreasing, and sofa sanitization.', 5, 'Chennai', 'OMR & Thiruvanmiyur', TRUE, '08:30 AM – 06:30 PM', 'APPROVED', TRUE, 76, 4.7, 1),
  (105, 7, 4, 'Split & window AC jet-wash servicing, PCB troubleshooting, and refrigerant refilling.', 4, 'Chennai', 'Tambaram & Guindy', TRUE, '09:00 AM – 07:00 PM', 'PENDING', FALSE, 0, 0.0, 0);

INSERT INTO services (id, provider_id, category_id, name, description, base_price, duration_mins, active) VALUES
  (201, 101, 1, 'Switchboard & MCB Repair', 'Inspection and repair of faulty sockets, MCB trips, and burning smell diagnostics.', 349.00, 45, TRUE),
  (202, 101, 1, 'Ceiling Fan & Light Installation', 'Complete mounting, regulator wiring, and safety testing for fans or chandeliers.', 499.00, 60, TRUE),
  (203, 101, 1, 'Home Inverter & UPS Setup', 'Single/double battery inverter wiring with dedicated backup line configuration.', 899.00, 90, TRUE),
  (204, 102, 1, 'Electrical Fault Inspection', 'Full home load check, earthing verification, and short-circuit isolation.', 299.00, 45, TRUE),
  (205, 102, 1, 'Smart Switch & Wiring Upgrade', 'Install Wi-Fi touch switches and modular plates with neutral line testing.', 649.00, 75, TRUE),
  (206, 103, 2, 'Tap & Mixer Leak Repair', 'Washer replacement, spindle fix, or new wall mixer fitting.', 299.00, 40, TRUE),
  (207, 103, 2, 'Drainage & Sink Blockage Clearing', 'High-pressure descaling and trap cleaning for kitchen/bathroom drains.', 549.00, 60, TRUE),
  (208, 104, 3, 'Full 2BHK Deep Cleaning', 'Floor scrubbing, bathroom descaling, kitchen chimney exterior & dusting.', 1899.00, 240, TRUE),
  (209, 104, 3, 'Sofa & Carpet Shampooing', 'Foam extraction cleaning for 5-seater fabric sofa set.', 799.00, 90, TRUE),
  (210, 105, 4, 'Split AC Foam-Jet Servicing', 'Indoor cooling coil wash, filter cleaning, and drain pipe flush.', 599.00, 60, TRUE);

INSERT INTO bookings (id, booking_code, customer_id, provider_id, service_id, category_id, service_date, time_slot, address, notes, status, amount) VALUES
  (5001, 'SC-5001', 1, 101, 201, 1, '2026-12-12', '10:00 AM – 11:00 AM', 'Flat 4B, Lotus Enclave, Adyar, Chennai 600020', 'Bedroom AC switchboard sparks slightly when turned on.', 'COMPLETED', 349.00),
  (5002, 'SC-5002', 1, 103, 206, 2, '2026-12-25', '02:00 PM – 03:00 PM', 'Flat 4B, Lotus Enclave, Adyar, Chennai 600020', 'Kitchen sink tap dripping continuously.', 'ACCEPTED', 299.00),
  (5003, 'SC-5003', 1, 101, 202, 1, '2026-12-26', '11:00 AM – 12:00 PM', 'Flat 4B, Lotus Enclave, Adyar, Chennai 600020', 'Need 2 new BLDC ceiling fans mounted in living room.', 'PENDING', 499.00),
  (5004, 'SC-5004', 2, 101, 203, 1, '2026-12-24', '03:00 PM – 04:30 PM', 'No. 18, Gandhi Nagar 2nd Main Rd, Adyar, Chennai', 'New Luminous inverter installation in utility balcony.', 'IN_PROGRESS', 899.00),
  (5005, 'SC-5005', 2, 104, 208, 3, '2026-12-10', '09:00 AM – 01:00 PM', 'No. 18, Gandhi Nagar 2nd Main Rd, Adyar, Chennai', 'Pre-festival deep cleaning.', 'COMPLETED', 1899.00);

INSERT INTO payments (id, booking_id, amount, commission_amount, method, status, paid_at) VALUES
  (7001, 5001, 349.00, 35.00, 'UPI', 'PAID', '2026-12-12 11:25:00'),
  (7002, 5002, 299.00, 30.00, 'CASH', 'PENDING', NULL),
  (7003, 5003, 499.00, 50.00, 'UPI', 'PENDING', NULL),
  (7004, 5004, 899.00, 90.00, 'CARD', 'PENDING', NULL),
  (7005, 5005, 1899.00, 190.00, 'UPI', 'PAID', '2026-12-10 13:40:00');

INSERT INTO reviews (id, booking_id, customer_id, provider_id, rating, comment) VALUES
  (8001, 5001, 1, 101, 5, 'Suresh arrived right on time, fixed the loose MCB terminal cleanly, and explained safety tips clearly.'),
  (8002, 5005, 2, 104, 5, 'Very thorough deep cleaning! Kitchen tiles and balcony look brand new.'),
  (8003, NULL, 2, 101, 5, 'Very professional wiring work and transparent pricing.'),
  (8004, NULL, 1, 102, 5, 'Quick fault isolation and neat finish.'),
  (8005, NULL, 2, 103, 5, 'Fixed concealed bathroom leakage without breaking tiles.');

INSERT INTO complaints (id, booking_id, raised_by_user_id, subject, description, status, resolution_note) VALUES
  (9001, 5005, 2, 'Team arrived 25 mins late', 'Quality of cleaning was great, though arrival was slightly delayed due to traffic without prior call.', 'OPEN', '');
