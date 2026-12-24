# Booking Lifecycle & Transitions

## Status Flow
`PENDING` → `ACCEPTED` → `IN_PROGRESS` → `COMPLETED`

Terminal alternatives:
- `PENDING` → `REJECTED` (Provider declines)
- `PENDING` / `ACCEPTED` → `CANCELLED` (Customer cancels)

## Role Permissions
- **Customer:** Creates `PENDING` bookings, cancels `PENDING`/`ACCEPTED` bookings, reviews `COMPLETED` jobs.
- **Provider:** Accepts or rejects `PENDING` requests, moves `ACCEPTED` → `IN_PROGRESS` → `COMPLETED`.
- **Admin:** Monitors all bookings across every status.
