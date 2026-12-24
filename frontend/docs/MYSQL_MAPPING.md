# MySQL Table Mapping

The frontend store models the 7 core ServiceConnect MySQL entities:

1. `users` — Customer, Provider, and Admin accounts.
2. `categories` — Service categories (Electrician, Plumber, Home Cleaning, AC & Appliance, Carpentry, Painting).
3. `providers` — Professional profile, locality, working hours, availability, and approval status.
4. `services` — Service offerings and base pricing linked to providers.
5. `bookings` — Customer booking requests, scheduled slots, addresses, and lifecycle statuses.
6. `payments` — Payment mode, status, amount, and platform commission.
7. `reviews` & `complaints` — Post-service customer ratings and support resolution records.
