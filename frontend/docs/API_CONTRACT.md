# Frontend to Spring Boot API Mapping

All frontend data calls are centralized inside `frontend/js/store.js` (`window.SC.api`).

| Frontend Method | Target Endpoint | Purpose |
|---|---|---|
| `api.login(email, password)` | `POST /api/auth/login` | Authenticate user |
| `api.register(payload)` | `POST /api/auth/register` | Register customer or provider |
| `api.getCategories()` | `GET /api/categories` | Fetch active categories |
| `api.getApprovedProviders(filters)` | `GET /api/providers` | Search and filter approved pros |
| `api.createBooking(payload)` | `POST /api/bookings` | Submit a new booking |
| `api.updateBookingStatus(id, status)` | `PATCH /api/bookings/{id}/status` | Transition booking state |
| `api.submitReview(payload)` | `POST /api/reviews` | Submit rating and feedback |
| `api.getAdminReport()` | `GET /api/admin/reports` | Fetch revenue & booking metrics |
