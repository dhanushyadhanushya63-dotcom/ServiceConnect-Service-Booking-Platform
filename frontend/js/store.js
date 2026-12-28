/**
 * ServiceConnect Frontend Data Store & API Layer
 * --------------------------------------------------------------------------
 * Persisted in localStorage so Customer, Provider, and Admin flows stay in sync.
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'serviceconnect_db_v2';
  const SESSION_KEY = 'serviceconnect_session_v2';

  const SEED_DB = {
    users: [
      {
        id: 1,
        name: 'Arjun Karthik',
        email: 'customer@serviceconnect.in',
        password: 'password123',
        phone: '+91 98401 11223',
        role: 'CUSTOMER',
        city: 'Chennai',
        status: 'ACTIVE',
        createdAt: '2026-10-02T09:30:00Z'
      },
      {
        id: 2,
        name: 'Priya Menon',
        email: 'priya@serviceconnect.in',
        password: 'password123',
        phone: '+91 98402 44556',
        role: 'CUSTOMER',
        city: 'Chennai',
        status: 'ACTIVE',
        createdAt: '2026-10-14T11:15:00Z'
      },
      {
        id: 3,
        name: 'Suresh Kumar',
        email: 'provider@serviceconnect.in',
        password: 'password123',
        phone: '+91 98840 77889',
        role: 'PROVIDER',
        city: 'Chennai',
        status: 'ACTIVE',
        createdAt: '2026-09-20T08:00:00Z'
      },
      {
        id: 4,
        name: 'Vikram Electricals',
        email: 'vikram@serviceconnect.in',
        password: 'password123',
        phone: '+91 97909 33445',
        role: 'PROVIDER',
        city: 'Chennai',
        status: 'ACTIVE',
        createdAt: '2026-09-25T10:00:00Z'
      },
      {
        id: 5,
        name: 'Ramesh Plumbing Co.',
        email: 'ramesh@serviceconnect.in',
        password: 'password123',
        phone: '+91 99400 22334',
        role: 'PROVIDER',
        city: 'Chennai',
        status: 'ACTIVE',
        createdAt: '2026-10-01T14:20:00Z'
      },
      {
        id: 6,
        name: 'Sparkle Home Care',
        email: 'sparkle@serviceconnect.in',
        password: 'password123',
        phone: '+91 96001 55667',
        role: 'PROVIDER',
        city: 'Chennai',
        status: 'ACTIVE',
        createdAt: '2026-10-05T12:10:00Z'
      },
      {
        id: 7,
        name: 'CoolAir Tech Experts',
        email: 'coolair@serviceconnect.in',
        password: 'password123',
        phone: '+91 98412 88990',
        role: 'PROVIDER',
        city: 'Chennai',
        status: 'ACTIVE',
        createdAt: '2026-11-18T16:40:00Z'
      },
      {
        id: 8,
        name: 'Anand Admin',
        email: 'admin@serviceconnect.in',
        password: 'password123',
        phone: '+91 90000 00001',
        role: 'ADMIN',
        city: 'Chennai',
        status: 'ACTIVE',
        createdAt: '2026-09-01T08:00:00Z'
      }
    ],

    categories: [
      {
        id: 1,
        name: 'Electrician',
        icon: '⚡',
        description: 'Wiring, switchboards, inverter setup, fan & lighting repairs.',
        active: true
      },
      {
        id: 2,
        name: 'Plumber',
        icon: '🔧',
        description: 'Leak fixes, pipe fittings, bathroom & kitchen tap installations.',
        active: true
      },
      {
        id: 3,
        name: 'Home Cleaning',
        icon: '✨',
        description: 'Deep house cleaning, sofa shampooing, kitchen & bath sanitization.',
        active: true
      },
      {
        id: 4,
        name: 'AC & Appliance',
        icon: '❄️',
        description: 'AC gas refill, split AC servicing, washing machine & fridge repair.',
        active: true
      },
      {
        id: 5,
        name: 'Carpentry',
        icon: '🪚',
        description: 'Furniture assembly, door hinges, modular wardrobe & lock repairs.',
        active: true
      },
      {
        id: 6,
        name: 'Painting',
        icon: '🎨',
        description: 'Interior & exterior wall painting, waterproofing and texture finishes.',
        active: true
      }
    ],

    providers: [
      {
        id: 101,
        userId: 3,
        categoryId: 1,
        bio: 'Licensed master electrician with 9+ years handling home rewiring, MCB panels, and inverter installations safely.',
        experienceYears: 9,
        city: 'Chennai',
        area: 'Adyar & Velachery',
        available: true,
        workingHours: '08:00 AM – 08:00 PM',
        approvalStatus: 'APPROVED',
        verified: true,
        completedJobs: 142,
        ratingAvg: 4.9,
        reviewCount: 2
      },
      {
        id: 102,
        userId: 4,
        categoryId: 1,
        bio: 'Fast diagnostics for short circuits, smart home switches, ceiling fans, and emergency power restoration.',
        experienceYears: 6,
        city: 'Chennai',
        area: 'Anna Nagar & Kilpauk',
        available: true,
        workingHours: '09:00 AM – 09:00 PM',
        approvalStatus: 'APPROVED',
        verified: true,
        completedJobs: 94,
        ratingAvg: 4.6,
        reviewCount: 1
      },
      {
        id: 103,
        userId: 5,
        categoryId: 2,
        bio: 'Specialized in concealed pipe leak detection, motor pump servicing, and bathroom fixture upgrades.',
        experienceYears: 8,
        city: 'Chennai',
        area: 'T. Nagar & Mylapore',
        available: true,
        workingHours: '07:30 AM – 07:30 PM',
        approvalStatus: 'APPROVED',
        verified: true,
        completedJobs: 118,
        ratingAvg: 4.8,
        reviewCount: 1
      },
      {
        id: 104,
        userId: 6,
        categoryId: 3,
        bio: 'Eco-friendly deep cleaning team for 1BHK–4BHK apartments, kitchen degreasing, and sofa sanitization.',
        experienceYears: 5,
        city: 'Chennai',
        area: 'OMR & Thiruvanmiyur',
        available: true,
        workingHours: '08:30 AM – 06:30 PM',
        approvalStatus: 'APPROVED',
        verified: true,
        completedJobs: 76,
        ratingAvg: 4.7,
        reviewCount: 1
      },
      {
        id: 105,
        userId: 7,
        categoryId: 4,
        bio: 'Split & window AC jet-wash servicing, PCB troubleshooting, and refrigerant refilling.',
        experienceYears: 4,
        city: 'Chennai',
        area: 'Tambaram & Guindy',
        available: true,
        workingHours: '09:00 AM – 07:00 PM',
        approvalStatus: 'PENDING',
        verified: false,
        completedJobs: 0,
        ratingAvg: 0,
        reviewCount: 0
      },
      {
        id: 106,
        userId: 3,
        categoryId: 5,
        bio: 'Custom door alignment, modular hinge repair, and flat-pack furniture assembly.',
        experienceYears: 7,
        city: 'Chennai',
        area: 'Adyar & Besant Nagar',
        available: true,
        workingHours: '09:00 AM – 07:00 PM',
        approvalStatus: 'APPROVED',
        verified: true,
        completedJobs: 52,
        ratingAvg: 4.8,
        reviewCount: 1
      },
      {
        id: 107,
        userId: 6,
        categoryId: 6,
        bio: 'Interior texture finishes, damp-proof primer coating, and room repainting.',
        experienceYears: 6,
        city: 'Chennai',
        area: 'Anna Nagar & OMR',
        available: true,
        workingHours: '09:00 AM – 06:30 PM',
        approvalStatus: 'APPROVED',
        verified: true,
        completedJobs: 44,
        ratingAvg: 4.7,
        reviewCount: 1
      }
    ],

    services: [
      {
        id: 201,
        providerId: 101,
        categoryId: 1,
        name: 'Switchboard & MCB Repair',
        description: 'Inspection and repair of faulty sockets, MCB trips, and burning smell diagnostics.',
        basePrice: 349,
        durationMins: 45,
        active: true
      },
      {
        id: 202,
        providerId: 101,
        categoryId: 1,
        name: 'Ceiling Fan & Light Installation',
        description: 'Complete mounting, regulator wiring, and safety testing for fans or chandeliers.',
        basePrice: 499,
        durationMins: 60,
        active: true
      },
      {
        id: 203,
        providerId: 101,
        categoryId: 1,
        name: 'Home Inverter & UPS Setup',
        description: 'Single/double battery inverter wiring with dedicated backup line configuration.',
        basePrice: 899,
        durationMins: 90,
        active: true
      },
      {
        id: 204,
        providerId: 102,
        categoryId: 1,
        name: 'Electrical Fault Inspection',
        description: 'Full home load check, earthing verification, and short-circuit isolation.',
        basePrice: 299,
        durationMins: 45,
        active: true
      },
      {
        id: 205,
        providerId: 102,
        categoryId: 1,
        name: 'Smart Switch & Wiring Upgrade',
        description: 'Install Wi-Fi touch switches and modular plates with neutral line testing.',
        basePrice: 649,
        durationMins: 75,
        active: true
      },
      {
        id: 206,
        providerId: 103,
        categoryId: 2,
        name: 'Tap & Mixer Leak Repair',
        description: 'Washer replacement, spindle fix, or new wall mixer fitting.',
        basePrice: 299,
        durationMins: 40,
        active: true
      },
      {
        id: 207,
        providerId: 103,
        categoryId: 2,
        name: 'Drainage & Sink Blockage Clearing',
        description: 'High-pressure descaling and trap cleaning for kitchen/bathroom drains.',
        basePrice: 549,
        durationMins: 60,
        active: true
      },
      {
        id: 208,
        providerId: 104,
        categoryId: 3,
        name: 'Full 2BHK Deep Cleaning',
        description: 'Floor scrubbing, bathroom descaling, kitchen chimney exterior & dusting.',
        basePrice: 1899,
        durationMins: 240,
        active: true
      },
      {
        id: 209,
        providerId: 104,
        categoryId: 3,
        name: 'Sofa & Carpet Shampooing',
        description: 'Foam extraction cleaning for 5-seater fabric sofa set.',
        basePrice: 799,
        durationMins: 90,
        active: true
      },
      {
        id: 210,
        providerId: 105,
        categoryId: 4,
        name: 'Split AC Foam-Jet Servicing',
        description: 'Indoor cooling coil wash, filter cleaning, and drain pipe flush.',
        basePrice: 599,
        durationMins: 60,
        active: true
      },
      {
        id: 211,
        providerId: 106,
        categoryId: 5,
        name: 'Door Hinge & Lock Repair',
        description: 'Alignment, hinge replacement, and latch servicing.',
        basePrice: 399,
        durationMins: 45,
        active: true
      },
      {
        id: 212,
        providerId: 107,
        categoryId: 6,
        name: '1-Room Interior Repainting',
        description: '2-coat low-VOC emulsion finish with furniture masking.',
        basePrice: 2499,
        durationMins: 240,
        active: true
      }
    ],

    bookings: [
      {
        id: 5001,
        bookingCode: 'SC-5001',
        customerId: 1,
        providerId: 101,
        serviceId: 201,
        categoryId: 1,
        serviceDate: '2026-12-12',
        timeSlot: '10:00 AM – 11:00 AM',
        address: 'Flat 4B, Lotus Enclave, Adyar, Chennai 600020',
        notes: 'Bedroom AC switchboard sparks slightly when turned on.',
        status: 'COMPLETED',
        amount: 349,
        createdAt: '2026-12-11T09:15:00Z',
        updatedAt: '2026-12-12T11:20:00Z'
      },
      {
        id: 5002,
        bookingCode: 'SC-5002',
        customerId: 1,
        providerId: 103,
        serviceId: 206,
        categoryId: 2,
        serviceDate: '2026-12-25',
        timeSlot: '02:00 PM – 03:00 PM',
        address: 'Flat 4B, Lotus Enclave, Adyar, Chennai 600020',
        notes: 'Kitchen sink tap dripping continuously.',
        status: 'ACCEPTED',
        amount: 299,
        createdAt: '2026-12-17T15:30:00Z',
        updatedAt: '2026-12-17T16:10:00Z'
      },
      {
        id: 5003,
        bookingCode: 'SC-5003',
        customerId: 1,
        providerId: 101,
        serviceId: 202,
        categoryId: 1,
        serviceDate: '2026-12-26',
        timeSlot: '11:00 AM – 12:00 PM',
        address: 'Flat 4B, Lotus Enclave, Adyar, Chennai 600020',
        notes: 'Need 2 new BLDC ceiling fans mounted in living room.',
        status: 'PENDING',
        amount: 499,
        createdAt: '2026-12-18T08:40:00Z',
        updatedAt: '2026-12-18T08:40:00Z'
      },
      {
        id: 5004,
        bookingCode: 'SC-5004',
        customerId: 2,
        providerId: 101,
        serviceId: 203,
        categoryId: 1,
        serviceDate: '2026-12-24',
        timeSlot: '03:00 PM – 04:30 PM',
        address: 'No. 18, Gandhi Nagar 2nd Main Rd, Adyar, Chennai',
        notes: 'New Luminous inverter installation in utility balcony.',
        status: 'IN_PROGRESS',
        amount: 899,
        createdAt: '2026-12-16T10:00:00Z',
        updatedAt: '2026-12-18T10:30:00Z'
      },
      {
        id: 5005,
        bookingCode: 'SC-5005',
        customerId: 2,
        providerId: 104,
        serviceId: 208,
        categoryId: 3,
        serviceDate: '2026-12-10',
        timeSlot: '09:00 AM – 01:00 PM',
        address: 'No. 18, Gandhi Nagar 2nd Main Rd, Adyar, Chennai',
        notes: 'Pre-festival deep cleaning.',
        status: 'COMPLETED',
        amount: 1899,
        createdAt: '2026-12-08T12:00:00Z',
        updatedAt: '2026-12-10T13:30:00Z'
      }
    ],

    payments: [
      { id: 7001, bookingId: 5001, amount: 349, commissionAmount: 35, method: 'UPI', status: 'PAID', paidAt: '2026-12-12T11:25:00Z' },
      { id: 7002, bookingId: 5002, amount: 299, commissionAmount: 30, method: 'CASH', status: 'PENDING', paidAt: null },
      { id: 7003, bookingId: 5003, amount: 499, commissionAmount: 50, method: 'UPI', status: 'PENDING', paidAt: null },
      { id: 7004, bookingId: 5004, amount: 899, commissionAmount: 90, method: 'CARD', status: 'PENDING', paidAt: null },
      { id: 7005, bookingId: 5005, amount: 1899, commissionAmount: 190, method: 'UPI', status: 'PAID', paidAt: '2026-12-10T13:40:00Z' }
    ],

    reviews: [
      {
        id: 8001,
        bookingId: 5001,
        customerId: 1,
        providerId: 101,
        rating: 5,
        comment: 'Suresh arrived right on time, fixed the loose MCB terminal cleanly, and explained safety tips clearly.',
        createdAt: '2026-12-12T14:00:00Z'
      },
      {
        id: 8002,
        bookingId: 5005,
        customerId: 2,
        providerId: 104,
        rating: 5,
        comment: 'Very thorough deep cleaning! Kitchen tiles and balcony look brand new.',
        createdAt: '2026-12-10T18:00:00Z'
      },
      {
        id: 8003,
        bookingId: 0,
        customerId: 2,
        providerId: 101,
        rating: 5,
        comment: 'Very professional wiring work and transparent pricing.',
        createdAt: '2026-11-28T11:00:00Z'
      },
      {
        id: 8004,
        bookingId: 0,
        customerId: 1,
        providerId: 102,
        rating: 5,
        comment: 'Quick fault isolation and neat finish.',
        createdAt: '2026-11-20T16:30:00Z'
      },
      {
        id: 8005,
        bookingId: 0,
        customerId: 2,
        providerId: 103,
        rating: 5,
        comment: 'Fixed concealed bathroom leakage without breaking tiles.',
        createdAt: '2026-11-22T10:15:00Z'
      }
    ],

    complaints: [
      {
        id: 9001,
        bookingId: 5005,
        raisedByUserId: 2,
        subject: 'Team arrived 25 mins late',
        description: 'Quality of cleaning was great, though arrival was slightly delayed due to traffic without prior call.',
        status: 'OPEN',
        resolutionNote: '',
        createdAt: '2026-12-10T19:00:00Z'
      }
    ]
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadDb() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const initial = clone(SEED_DB);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
        return initial;
      }
      return JSON.parse(raw);
    } catch (err) {
      return clone(SEED_DB);
    }
  }

  function saveDb(db) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  }

  function nextId(items, fallbackStart) {
    if (!items.length) return fallbackStart;
    return Math.max(...items.map((x) => Number(x.id) || 0)) + 1;
  }

  function getSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (err) {
      return null;
    }
  }

  function setSession(user) {
    if (!user) {
      localStorage.removeItem(SESSION_KEY);
      return;
    }
    localStorage.setItem(
      SESSION_KEY,
      JSON.stringify({ id: user.id, name: user.name, email: user.email, role: user.role, city: user.city })
    );
  }

  function enrichProvider(db, provider) {
    const user = db.users.find((u) => u.id === provider.userId) || {};
    const category = db.categories.find((c) => c.id === provider.categoryId) || {};
    const services = db.services.filter((s) => s.providerId === provider.id && s.active);
    const reviews = db.reviews
      .filter((r) => r.providerId === provider.id)
      .map((r) => {
        const customer = db.users.find((u) => u.id === r.customerId);
        return { ...r, customerName: customer ? customer.name : 'Verified Customer' };
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const minPrice = services.length ? Math.min(...services.map((s) => s.basePrice)) : 0;

    return {
      ...provider,
      name: user.name || 'Service Pro',
      email: user.email || '',
      phone: user.phone || '',
      categoryName: category.name || 'General',
      categoryIcon: category.icon || '🛠️',
      services,
      reviews,
      startingPrice: minPrice
    };
  }

  function enrichBooking(db, booking) {
    const customer = db.users.find((u) => u.id === booking.customerId) || {};
    const providerRaw = db.providers.find((p) => p.id === booking.providerId) || {};
    const providerUser = db.users.find((u) => u.id === providerRaw.userId) || {};
    const service = db.services.find((s) => s.id === booking.serviceId) || {};
    const category = db.categories.find((c) => c.id === booking.categoryId) || {};
    const payment = db.payments.find((p) => p.bookingId === booking.id) || null;
    const review = db.reviews.find((r) => r.bookingId === booking.id) || null;

    return {
      ...booking,
      customerName: customer.name || 'Customer',
      customerPhone: customer.phone || '',
      providerName: providerUser.name || 'Professional',
      providerPhone: providerUser.phone || '',
      providerArea: providerRaw.area || '',
      serviceName: service.name || 'Service',
      categoryName: category.name || 'General',
      categoryIcon: category.icon || '🛠️',
      payment,
      review
    };
  }

  function recalculateProviderStats(db, providerId) {
    const provider = db.providers.find((p) => p.id === providerId);
    if (!provider) return;
    const providerReviews = db.reviews.filter((r) => r.providerId === providerId);
    provider.reviewCount = providerReviews.length;
    provider.ratingAvg = providerReviews.length
      ? Number((providerReviews.reduce((acc, r) => acc + r.rating, 0) / providerReviews.length).toFixed(1))
      : 0;
    const baseCount = provider.id === 101 ? 141 : provider.id === 104 ? 75 : provider.id === 102 ? 94 : provider.id === 103 ? 118 : 0;
    provider.completedJobs = db.bookings.filter((b) => b.providerId === providerId && b.status === 'COMPLETED').length + baseCount;
  }

  const api = {
    getCurrentUser() {
      const session = getSession();
      if (!session) return null;
      const db = loadDb();
      const user = db.users.find((u) => u.id === session.id);
      if (!user || user.status !== 'ACTIVE') {
        setSession(null);
        return null;
      }
      return { ...user };
    },

    login(email, password) {
      const db = loadDb();
      const user = db.users.find(
        (u) => u.email.toLowerCase() === String(email).trim().toLowerCase() && u.password === password
      );
      if (!user) return { ok: false, error: 'Incorrect email or password. Please try again.' };
      if (user.status !== 'ACTIVE') return { ok: false, error: 'Your account is currently suspended. Contact support.' };
      setSession(user);
      return { ok: true, user };
    },

    loginAsDemo(role) {
      const db = loadDb();
      const emailMap = {
        CUSTOMER: 'customer@serviceconnect.in',
        PROVIDER: 'provider@serviceconnect.in',
        ADMIN: 'admin@serviceconnect.in'
      };
      const user = db.users.find((u) => u.email === emailMap[role]);
      if (!user) return { ok: false, error: 'Account not found.' };
      setSession(user);
      return { ok: true, user };
    },

    logout() {
      setSession(null);
    },

    register(payload) {
      const db = loadDb();
      const email = String(payload.email || '').trim().toLowerCase();
      if (!email || !payload.name || !payload.password) {
        return { ok: false, error: 'Please fill in all required fields.' };
      }
      if (db.users.some((u) => u.email.toLowerCase() === email)) {
        return { ok: false, error: 'An account with this email already exists.' };
      }

      const newUser = {
        id: nextId(db.users, 1),
        name: payload.name.trim(),
        email,
        password: payload.password,
        phone: payload.phone ? payload.phone.trim() : '+91 90000 00000',
        role: payload.role === 'PROVIDER' ? 'PROVIDER' : 'CUSTOMER',
        city: payload.city ? payload.city.trim() : 'Chennai',
        status: 'ACTIVE',
        createdAt: new Date().toISOString()
      };
      db.users.push(newUser);

      if (newUser.role === 'PROVIDER') {
        const categoryId = Number(payload.categoryId) || 1;
        const providerId = nextId(db.providers, 101);
        db.providers.push({
          id: providerId,
          userId: newUser.id,
          categoryId,
          bio: payload.bio || 'Dedicated local service professional ready to help.',
          experienceYears: Number(payload.experienceYears) || 2,
          city: newUser.city,
          area: payload.area || newUser.city,
          available: true,
          workingHours: '09:00 AM – 07:00 PM',
          approvalStatus: 'PENDING',
          verified: false,
          completedJobs: 0,
          ratingAvg: 0,
          reviewCount: 0
        });

        if (payload.serviceName && payload.basePrice) {
          db.services.push({
            id: nextId(db.services, 201),
            providerId,
            categoryId,
            name: payload.serviceName.trim(),
            description: 'Standard doorstep service.',
            basePrice: Number(payload.basePrice) || 399,
            durationMins: 60,
            active: true
          });
        }
      }

      saveDb(db);
      setSession(newUser);
      return { ok: true, user: newUser };
    },

    getCategories(includeInactive = false) {
      const db = loadDb();
      return db.categories
        .filter((c) => includeInactive || c.active)
        .map((c) => ({
          ...c,
          providerCount: db.providers.filter((p) => p.categoryId === c.id && p.approvalStatus === 'APPROVED').length
        }));
    },

    addCategory({ name, icon, description }) {
      const db = loadDb();
      if (!name || !name.trim()) return { ok: false, error: 'Category name is required.' };
      const cat = {
        id: nextId(db.categories, 1),
        name: name.trim(),
        icon: (icon || '🛠️').trim(),
        description: (description || 'Local doorstep service category.').trim(),
        active: true
      };
      db.categories.push(cat);
      saveDb(db);
      return { ok: true, category: cat };
    },

    toggleCategory(categoryId) {
      const db = loadDb();
      const cat = db.categories.find((c) => c.id === Number(categoryId));
      if (!cat) return { ok: false, error: 'Category not found.' };
      cat.active = !cat.active;
      saveDb(db);
      return { ok: true, category: cat };
    },

    getApprovedProviders(filters = {}) {
      const db = loadDb();
      let list = db.providers.filter((p) => p.approvalStatus === 'APPROVED').map((p) => enrichProvider(db, p));

      if (filters.categoryId && filters.categoryId !== 'ALL') {
        list = list.filter((p) => p.categoryId === Number(filters.categoryId));
      }
      if (filters.city && filters.city !== 'ALL') {
        const targetCity = filters.city.trim().toLowerCase();
        list = list.filter((p) => p.city.toLowerCase() === targetCity);
      }
      if (filters.availableOnly) {
        list = list.filter((p) => p.available);
      }
      if (filters.query && filters.query.trim()) {
        const q = filters.query.trim().toLowerCase();
        list = list.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.categoryName.toLowerCase().includes(q) ||
            p.area.toLowerCase().includes(q) ||
            p.bio.toLowerCase().includes(q) ||
            p.services.some((s) => s.name.toLowerCase().includes(q))
        );
      }
      if (filters.sortBy === 'price_asc') {
        list.sort((a, b) => (a.startingPrice || 99999) - (b.startingPrice || 99999));
      } else if (filters.sortBy === 'experience') {
        list.sort((a, b) => b.experienceYears - a.experienceYears);
      } else {
        list.sort((a, b) => b.ratingAvg - a.ratingAvg || b.completedJobs - a.completedJobs);
      }
      return list;
    },

    getProviderById(providerId) {
      const db = loadDb();
      const p = db.providers.find((item) => item.id === Number(providerId));
      return p ? enrichProvider(db, p) : null;
    },

    getProviderByUserId(userId) {
      const db = loadDb();
      const p = db.providers.find((item) => item.userId === Number(userId));
      return p ? enrichProvider(db, p) : null;
    },

    getAllProvidersForAdmin() {
      const db = loadDb();
      return db.providers.map((p) => enrichProvider(db, p));
    },

    updateProviderApproval(providerId, approvalStatus) {
      const db = loadDb();
      const p = db.providers.find((item) => item.id === Number(providerId));
      if (!p) return { ok: false, error: 'Provider not found.' };
      p.approvalStatus = approvalStatus;
      p.verified = approvalStatus === 'APPROVED';
      saveDb(db);
      return { ok: true, provider: enrichProvider(db, p) };
    },

    updateProviderProfile(providerId, updates) {
      const db = loadDb();
      const p = db.providers.find((item) => item.id === Number(providerId));
      if (!p) return { ok: false, error: 'Provider profile not found.' };
      if (typeof updates.available === 'boolean') p.available = updates.available;
      if (updates.bio !== undefined) p.bio = updates.bio.trim();
      if (updates.area !== undefined) p.area = updates.area.trim();
      if (updates.city !== undefined) p.city = updates.city.trim();
      if (updates.workingHours !== undefined) p.workingHours = updates.workingHours.trim();
      if (updates.experienceYears !== undefined) p.experienceYears = Number(updates.experienceYears) || 1;
      if (updates.categoryId !== undefined) p.categoryId = Number(updates.categoryId);
      saveDb(db);
      return { ok: true, provider: enrichProvider(db, p) };
    },

    addProviderService(providerId, { name, description, basePrice, durationMins }) {
      const db = loadDb();
      const provider = db.providers.find((p) => p.id === Number(providerId));
      if (!provider) return { ok: false, error: 'Provider not found.' };
      if (!name || !basePrice) return { ok: false, error: 'Service name and price are required.' };

      const service = {
        id: nextId(db.services, 201),
        providerId: provider.id,
        categoryId: provider.categoryId,
        name: name.trim(),
        description: (description || 'Standard doorstep service.').trim(),
        basePrice: Number(basePrice),
        durationMins: Number(durationMins) || 60,
        active: true
      };
      db.services.push(service);
      saveDb(db);
      return { ok: true, service };
    },

    deleteProviderService(serviceId) {
      const db = loadDb();
      const svc = db.services.find((s) => s.id === Number(serviceId));
      if (!svc) return { ok: false, error: 'Service not found.' };
      svc.active = false;
      saveDb(db);
      return { ok: true };
    },

    createBooking({ customerId, providerId, serviceId, serviceDate, timeSlot, address, notes, paymentMethod }) {
      const db = loadDb();
      const provider = db.providers.find((p) => p.id === Number(providerId));
      const service = db.services.find((s) => s.id === Number(serviceId));
      if (!provider || !service) return { ok: false, error: 'Selected service is currently unavailable.' };
      if (!provider.available) return { ok: false, error: 'This professional is currently unavailable.' };
      if (!serviceDate || !timeSlot || !address || !address.trim()) {
        return { ok: false, error: 'Please fill in date, time slot, and service address.' };
      }

      const id = nextId(db.bookings, 5001);
      const now = new Date().toISOString();
      const booking = {
        id,
        bookingCode: `SC-${id}`,
        customerId: Number(customerId),
        providerId: provider.id,
        serviceId: service.id,
        categoryId: service.categoryId,
        serviceDate,
        timeSlot,
        address: address.trim(),
        notes: (notes || '').trim(),
        status: 'PENDING',
        amount: service.basePrice,
        createdAt: now,
        updatedAt: now
      };
      db.bookings.push(booking);

      db.payments.push({
        id: nextId(db.payments, 7001),
        bookingId: id,
        amount: service.basePrice,
        commissionAmount: Math.round(service.basePrice * 0.1),
        method: paymentMethod || 'UPI',
        status: 'PENDING',
        paidAt: null
      });

      saveDb(db);
      return { ok: true, booking: enrichBooking(db, booking) };
    },

    getBookingsForCustomer(customerId) {
      const db = loadDb();
      return db.bookings
        .filter((b) => b.customerId === Number(customerId))
        .map((b) => enrichBooking(db, b))
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    },

    getBookingsForProvider(providerId) {
      const db = loadDb();
      return db.bookings
        .filter((b) => b.providerId === Number(providerId))
        .map((b) => enrichBooking(db, b))
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    },

    getBookingByCode(code) {
      const db = loadDb();
      const found = db.bookings.find((b) => b.bookingCode.toUpperCase() === String(code || '').trim().toUpperCase());
      return found ? enrichBooking(db, found) : null;
    },

    getAllBookings() {
      const db = loadDb();
      return db.bookings.map((b) => enrichBooking(db, b)).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    },

    updateBookingStatus(bookingId, nextStatus) {
      const db = loadDb();
      const booking = db.bookings.find((b) => b.id === Number(bookingId));
      if (!booking) return { ok: false, error: 'Booking not found.' };

      const validTransitions = {
        PENDING: ['ACCEPTED', 'REJECTED', 'CANCELLED'],
        ACCEPTED: ['IN_PROGRESS', 'CANCELLED'],
        IN_PROGRESS: ['COMPLETED'],
        COMPLETED: [],
        REJECTED: [],
        CANCELLED: []
      };

      if (!(validTransitions[booking.status] || []).includes(nextStatus)) {
        return { ok: false, error: `Cannot change status from ${booking.status} to ${nextStatus}.` };
      }

      booking.status = nextStatus;
      booking.updatedAt = new Date().toISOString();

      const payment = db.payments.find((p) => p.bookingId === booking.id);
      if (payment) {
        if (nextStatus === 'COMPLETED') {
          payment.status = 'PAID';
          payment.paidAt = new Date().toISOString();
        } else if (nextStatus === 'REJECTED' || nextStatus === 'CANCELLED') {
          payment.status = 'REFUNDED';
        }
      }

      if (nextStatus === 'COMPLETED') recalculateProviderStats(db, booking.providerId);
      saveDb(db);
      return { ok: true, booking: enrichBooking(db, booking) };
    },

    submitReview({ bookingId, customerId, rating, comment }) {
      const db = loadDb();
      const booking = db.bookings.find((b) => b.id === Number(bookingId));
      if (!booking || booking.status !== 'COMPLETED') return { ok: false, error: 'Only completed services can be reviewed.' };
      if (db.reviews.some((r) => r.bookingId === booking.id)) return { ok: false, error: 'You already reviewed this service.' };

      const review = {
        id: nextId(db.reviews, 8001),
        bookingId: booking.id,
        customerId: Number(customerId),
        providerId: booking.providerId,
        rating: Math.max(1, Math.min(5, Number(rating) || 5)),
        comment: (comment || '').trim(),
        createdAt: new Date().toISOString()
      };
      db.reviews.push(review);
      recalculateProviderStats(db, booking.providerId);
      saveDb(db);
      return { ok: true, review };
    },

    getAllUsers() {
      const db = loadDb();
      return db.users.map((u) => ({ ...u }));
    },

    toggleUserStatus(userId) {
      const db = loadDb();
      const user = db.users.find((u) => u.id === Number(userId));
      if (!user) return { ok: false, error: 'User not found.' };
      if (user.role === 'ADMIN') return { ok: false, error: 'Admin account cannot be suspended.' };
      user.status = user.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
      saveDb(db);
      return { ok: true, user };
    },

    getComplaints() {
      const db = loadDb();
      return db.complaints
        .map((c) => {
          const user = db.users.find((u) => u.id === c.raisedByUserId) || {};
          const booking = db.bookings.find((b) => b.id === c.bookingId) || {};
          return {
            ...c,
            userName: user.name || 'Customer',
            userRole: user.role || 'CUSTOMER',
            bookingCode: booking.bookingCode || `SC-${c.bookingId}`
          };
        })
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    },

    createComplaint({ bookingId, raisedByUserId, subject, description }) {
      const db = loadDb();
      if (!subject || !description) return { ok: false, error: 'Subject and details are required.' };
      const complaint = {
        id: nextId(db.complaints, 9001),
        bookingId: Number(bookingId),
        raisedByUserId: Number(raisedByUserId),
        subject: subject.trim(),
        description: description.trim(),
        status: 'OPEN',
        resolutionNote: '',
        createdAt: new Date().toISOString()
      };
      db.complaints.push(complaint);
      saveDb(db);
      return { ok: true, complaint };
    },

    resolveComplaint(complaintId, status, resolutionNote) {
      const db = loadDb();
      const c = db.complaints.find((item) => item.id === Number(complaintId));
      if (!c) return { ok: false, error: 'Ticket not found.' };
      c.status = status;
      c.resolutionNote = (resolutionNote || '').trim();
      saveDb(db);
      return { ok: true, complaint: c };
    },

    getAdminReport() {
      const db = loadDb();
      const totalUsers = db.users.length;
      const totalProviders = db.providers.length;
      const pendingApprovals = db.providers.filter((p) => p.approvalStatus === 'PENDING').length;
      const totalBookings = db.bookings.length;
      const completedBookings = db.bookings.filter((b) => b.status === 'COMPLETED').length;
      const openComplaints = db.complaints.filter((c) => c.status !== 'RESOLVED').length;

      const paidPayments = db.payments.filter((p) => p.status === 'PAID');
      const grossRevenue = paidPayments.reduce((acc, p) => acc + p.amount, 0);
      const platformCommission = paidPayments.reduce((acc, p) => acc + p.commissionAmount, 0);

      const categoryBreakdown = db.categories.map((c) => ({
        id: c.id,
        name: c.name,
        icon: c.icon,
        bookingsCount: db.bookings.filter((b) => b.categoryId === c.id).length,
        revenue: db.bookings.filter((b) => b.categoryId === c.id && b.status === 'COMPLETED').reduce((acc, b) => acc + b.amount, 0)
      }));

      const statusBreakdown = ['PENDING', 'ACCEPTED', 'IN_PROGRESS', 'COMPLETED', 'REJECTED', 'CANCELLED'].map((status) => ({
        status,
        count: db.bookings.filter((b) => b.status === status).length
      }));

      return {
        totalUsers,
        totalProviders,
        pendingApprovals,
        totalBookings,
        completedBookings,
        openComplaints,
        grossRevenue,
        platformCommission,
        categoryBreakdown,
        statusBreakdown
      };
    }
  };

  global.SC = global.SC || {};
  global.SC.api = api;
})(window);
