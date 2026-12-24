document.addEventListener('DOMContentLoaded', () => {
  const { api, ui } = window.SC;

  ui.renderNavbar('services');
  ui.renderFooter();

  const params = new URLSearchParams(window.location.search);
  const state = {
    categoryId: params.get('cat') || 'ALL',
    query: params.get('q') || '',
    sortBy: 'rating',
    availableOnly: false,
    compareIds: []
  };

  const queryInput = document.getElementById('filter-query');
  const sortSelect = document.getElementById('filter-sort');
  const availCheck = document.getElementById('filter-available');
  const pillsContainer = document.getElementById('category-pills');
  const listEl = document.getElementById('providers-list');
  const countEl = document.getElementById('services-result-count');
  const compareTray = document.getElementById('compare-tray');
  const compareCountLabel = document.getElementById('compare-count-label');

  queryInput.value = state.query;

  function renderCategoryPills() {
    const categories = api.getCategories(false);
    const allPill = `<button type="button" class="pill-tab ${state.categoryId === 'ALL' ? 'active' : ''}" data-cat="ALL">All Services</button>`;
    const catPills = categories
      .map(
        (c) => `
        <button type="button" class="pill-tab ${String(state.categoryId) === String(c.id) ? 'active' : ''}" data-cat="${c.id}">
          ${ui.escapeHtml(c.icon)} ${ui.escapeHtml(c.name)} (${c.providerCount})
        </button>
      `
      )
      .join('');
    pillsContainer.innerHTML = allPill + catPills;

    pillsContainer.querySelectorAll('.pill-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.categoryId = btn.getAttribute('data-cat');
        renderCategoryPills();
        renderProviders();
      });
    });
  }

  function updateCompareTray() {
    if (state.compareIds.length === 0) {
      compareTray.classList.add('hidden');
      return;
    }
    compareTray.classList.remove('hidden');
    compareCountLabel.textContent = `${state.compareIds.length} professional${state.compareIds.length > 1 ? 's' : ''} selected`;
  }

  function renderProviders() {
    const providers = api.getApprovedProviders({
      categoryId: state.categoryId,
      query: state.query,
      sortBy: state.sortBy,
      availableOnly: state.availableOnly
    });

    countEl.textContent = `${providers.length} Professional${providers.length === 1 ? '' : 's'} Available`;

    if (!providers.length) {
      listEl.innerHTML = `
        <div class="empty-state" style="grid-column:1 / -1">
          <h3 style="margin:0 0 6px;color:var(--text-primary)">No matching professionals found</h3>
          <p style="margin:0 0 14px">Try another search term or view all service categories.</p>
          <button type="button" class="btn btn-secondary" id="reset-filters-btn">Show All Services</button>
        </div>
      `;
      document.getElementById('reset-filters-btn').addEventListener('click', () => {
        state.categoryId = 'ALL';
        state.query = '';
        state.availableOnly = false;
        queryInput.value = '';
        availCheck.checked = false;
        renderCategoryPills();
        renderProviders();
      });
      return;
    }

    listEl.innerHTML = providers
      .map((p, idx) => {
        const isCompared = state.compareIds.includes(p.id);
        const topServices = p.services.slice(0, 2);
        return `
          <div class="card card-hover provider-card anim-fade-up delay-${(idx % 3) + 1}">
            <div>
              <div class="flex items-center justify-between gap-2 mb-2">
                <div class="flex items-center gap-2">
                  <span class="avatar-circle avatar-lg">${ui.escapeHtml(ui.initials(p.name))}</span>
                  <div>
                    <h3 style="margin:0;font-size:16.5px">${ui.escapeHtml(p.name)}</h3>
                    <div class="text-muted" style="font-size:13px">${ui.escapeHtml(p.categoryIcon)} ${ui.escapeHtml(p.categoryName)}</div>
                  </div>
                </div>
                ${p.available ? '<span class="badge badge-completed">Available</span>' : '<span class="badge badge-neutral">Busy</span>'}
              </div>

              <div class="provider-meta-row mb-2">
                <span>⭐ <strong>${p.ratingAvg || 'New'}</strong> (${p.reviewCount} reviews)</span>
                <span>• ${p.experienceYears} yrs exp</span>
                <span>• ${p.completedJobs} jobs</span>
              </div>
              <div class="text-muted" style="font-size:12.5px;margin-bottom:10px">
                📍 ${ui.escapeHtml(p.area)}, ${ui.escapeHtml(p.city)} &nbsp;|&nbsp; 🕒 ${ui.escapeHtml(p.workingHours)}
              </div>

              <p class="text-secondary" style="font-size:13.5px;margin:0 0 12px">${ui.escapeHtml(p.bio)}</p>

              <div style="background:var(--bg-page);border:1px solid var(--border-light);border-radius:var(--radius-sm);padding:10px">
                <div style="font-size:11.5px;font-weight:700;color:var(--text-muted);text-transform:uppercase;margin-bottom:6px">Starting Rates</div>
                ${
                  topServices.length
                    ? topServices
                        .map(
                          (s) => `
                          <div class="flex items-center justify-between" style="font-size:13px;padding:3px 0">
                            <span>${ui.escapeHtml(s.name)}</span>
                            <strong>${ui.formatCurrency(s.basePrice)}</strong>
                          </div>
                        `
                        )
                        .join('')
                    : '<div class="text-muted" style="font-size:13px">Custom quote</div>'
                }
              </div>
            </div>

            <div style="border-top:1px solid var(--border-light);padding-top:14px">
              <div class="flex items-center justify-between mb-2">
                <div class="provider-price">${ui.formatCurrency(p.startingPrice)} <span>onwards</span></div>
                <label class="flex items-center gap-1" style="font-size:13px;font-weight:600;cursor:pointer;color:var(--text-secondary)">
                  <input type="checkbox" class="compare-checkbox" data-id="${p.id}" ${isCompared ? 'checked' : ''} />
                  Compare
                </label>
              </div>
              <div class="flex gap-2">
                <button type="button" class="btn btn-secondary btn-sm" style="flex:1" data-view-profile="${p.id}">View Profile</button>
                <button type="button" class="btn btn-primary btn-sm" style="flex:1" data-book-provider="${p.id}" ${!p.available || !p.services.length ? 'disabled' : ''}>
                  Book Now
                </button>
              </div>
            </div>
          </div>
        `;
      })
      .join('');

    listEl.querySelectorAll('.compare-checkbox').forEach((cb) => {
      cb.addEventListener('change', () => {
        const id = Number(cb.getAttribute('data-id'));
        if (cb.checked) {
          if (state.compareIds.length >= 3) {
            cb.checked = false;
            ui.toast('You can compare up to 3 professionals at once.', 'error');
            return;
          }
          if (!state.compareIds.includes(id)) state.compareIds.push(id);
        } else {
          state.compareIds = state.compareIds.filter((item) => item !== id);
        }
        updateCompareTray();
      });
    });

    listEl.querySelectorAll('[data-view-profile]').forEach((btn) => {
      btn.addEventListener('click', () => openProfileModal(Number(btn.getAttribute('data-view-profile'))));
    });

    listEl.querySelectorAll('[data-book-provider]').forEach((btn) => {
      btn.addEventListener('click', () => openBookingModal(Number(btn.getAttribute('data-book-provider'))));
    });
  }

  function openProfileModal(providerId) {
    const p = api.getProviderById(providerId);
    if (!p) return;

    const servicesHtml = p.services
      .map(
        (s) => `
        <div class="flex items-center justify-between" style="padding:10px 12px;border:1px solid var(--border-light);border-radius:var(--radius-sm);margin-bottom:8px">
          <div>
            <strong>${ui.escapeHtml(s.name)}</strong>
            <div class="text-muted" style="font-size:12.5px">${ui.escapeHtml(s.description)} • ~${s.durationMins} mins</div>
          </div>
          <div class="flex items-center gap-2">
            <strong>${ui.formatCurrency(s.basePrice)}</strong>
            <button type="button" class="btn btn-primary btn-sm modal-book-svc" data-provider="${p.id}" data-service="${s.id}" ${!p.available ? 'disabled' : ''}>Book</button>
          </div>
        </div>
      `
      )
      .join('');

    const reviewsHtml = p.reviews.length
      ? p.reviews
          .map(
            (r) => `
            <div style="padding:10px 0;border-bottom:1px solid var(--border-light)">
              <div class="flex items-center justify-between">
                <strong>${ui.escapeHtml(r.customerName)}</strong>
                <span>${ui.renderStars(r.rating)}</span>
              </div>
              <p class="text-secondary" style="margin:4px 0 2px;font-size:13.5px">${ui.escapeHtml(r.comment)}</p>
              <span class="text-muted" style="font-size:12px">${ui.formatDate(r.createdAt)}</span>
            </div>
          `
          )
          .join('')
      : '<p class="text-muted" style="font-size:13.5px">No reviews yet.</p>';

    const modal = ui.openModal({
      title: `${p.name}`,
      large: true,
      bodyHtml: `
        <div class="flex items-center justify-between flex-wrap gap-2 mb-3">
          <div class="flex items-center gap-3">
            <span class="avatar-circle avatar-lg">${ui.escapeHtml(ui.initials(p.name))}</span>
            <div>
              <div class="flex items-center gap-2">
                <strong style="font-size:18px">${ui.escapeHtml(p.name)}</strong>
                ${p.verified ? '<span class="badge badge-verified">✓ Verified</span>' : ''}
              </div>
              <div class="text-secondary" style="font-size:13.5px">
                ${ui.escapeHtml(p.categoryIcon)} ${ui.escapeHtml(p.categoryName)} • ${p.experienceYears} yrs exp • 📍 ${ui.escapeHtml(p.area)}, ${ui.escapeHtml(p.city)}
              </div>
            </div>
          </div>
          <div>⭐ <strong>${p.ratingAvg || 'New'}</strong> (${p.reviewCount} reviews) • ${p.completedJobs} completed</div>
        </div>

        <p class="text-secondary" style="font-size:14px;margin-bottom:18px">${ui.escapeHtml(p.bio)}</p>

        <h4 style="margin:0 0 10px">Services &amp; Pricing</h4>
        ${servicesHtml || '<p class="text-muted">No services listed.</p>'}

        <h4 style="margin:18px 0 8px">Customer Reviews</h4>
        <div>${reviewsHtml}</div>
      `
    });

    modal.querySelectorAll('.modal-book-svc').forEach((btn) => {
      btn.addEventListener('click', () => {
        openBookingModal(Number(btn.getAttribute('data-provider')), Number(btn.getAttribute('data-service')));
      });
    });
  }

  function openBookingModal(providerId, preselectedServiceId) {
    const p = api.getProviderById(providerId);
    if (!p) return;

    const currentUser = api.getCurrentUser();
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    const selectedServiceId = preselectedServiceId || (p.services[0] ? p.services[0].id : null);

    const authNotice = !currentUser
      ? `
        <div class="alert-banner alert-warning">
          <div style="font-size:13.5px">Please sign in or create a free account to confirm your booking.</div>
          <div class="flex gap-2">
            <a href="login.html" class="btn btn-primary btn-sm">Log In</a>
            <a href="register.html" class="btn btn-secondary btn-sm">Sign Up</a>
          </div>
        </div>
      `
      : currentUser.role !== 'CUSTOMER'
      ? `
        <div class="alert-banner alert-warning">
          <div style="font-size:13.5px">You are signed in as a ${ui.escapeHtml(currentUser.role.toLowerCase())}. Please log in with a customer account to book a service.</div>
        </div>
      `
      : '';

    const modal = ui.openModal({
      title: `Book ${p.name}`,
      bodyHtml: `
        ${authNotice}
        <form id="booking-form">
          <div class="form-group">
            <label class="form-label" for="book-service">Choose Service</label>
            <select id="book-service" class="form-control" required>
              ${p.services
                .map(
                  (s) =>
                    `<option value="${s.id}" data-price="${s.basePrice}" ${s.id === selectedServiceId ? 'selected' : ''}>${ui.escapeHtml(s.name)} — ${ui.formatCurrency(s.basePrice)} (${s.durationMins} mins)</option>`
                )
                .join('')}
            </select>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="book-date">Visit Date</label>
              <input type="date" id="book-date" class="form-control" value="${tomorrow}" min="${new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().split('T')[0]}" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="book-slot">Preferred Time</label>
              <select id="book-slot" class="form-control" required>
                <option value="09:00 AM – 10:00 AM">09:00 AM – 10:00 AM</option>
                <option value="10:00 AM – 11:00 AM" selected>10:00 AM – 11:00 AM</option>
                <option value="12:00 PM – 01:00 PM">12:00 PM – 01:00 PM</option>
                <option value="02:00 PM – 03:00 PM">02:00 PM – 03:00 PM</option>
                <option value="04:00 PM – 05:00 PM">04:00 PM – 05:00 PM</option>
                <option value="06:00 PM – 07:00 PM">06:00 PM – 07:00 PM</option>
              </select>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="book-address">Your Home / Office Address</label>
            <textarea id="book-address" class="form-control" rows="2" placeholder="Door No, Building, Street, Area, Landmark" required></textarea>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="book-payment">Payment Option</label>
              <select id="book-payment" class="form-control">
                <option value="UPI">UPI after service</option>
                <option value="CASH">Cash after service</option>
                <option value="CARD">Debit / Credit Card</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="book-notes">Instructions (Optional)</label>
              <input type="text" id="book-notes" class="form-control" placeholder="e.g. Call on arrival" />
            </div>
          </div>

          <div style="background:var(--bg-page);border:1px solid var(--border-light);border-radius:var(--radius-md);padding:12px 14px;margin-bottom:16px" class="flex items-center justify-between">
            <div>
              <div style="font-size:12.5px;color:var(--text-muted)">Service Charge</div>
              <strong id="book-price-preview" style="font-size:20px"></strong>
            </div>
            <span class="badge badge-verified">Pay after job completion</span>
          </div>

          <button type="submit" class="btn btn-primary btn-lg" style="width:100%" ${!currentUser || currentUser.role !== 'CUSTOMER' ? 'disabled' : ''}>
            Confirm Booking
          </button>
        </form>
      `
    });

    const serviceSelect = modal.querySelector('#book-service');
    const pricePreview = modal.querySelector('#book-price-preview');

    function syncPrice() {
      const opt = serviceSelect.options[serviceSelect.selectedIndex];
      pricePreview.textContent = ui.formatCurrency(opt ? opt.getAttribute('data-price') : 0);
    }
    syncPrice();
    serviceSelect.addEventListener('change', syncPrice);

    modal.querySelector('#booking-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const activeUser = api.getCurrentUser();
      if (!activeUser || activeUser.role !== 'CUSTOMER') {
        ui.toast('Please sign in as a customer to book.', 'error');
        return;
      }

      const res = api.createBooking({
        customerId: activeUser.id,
        providerId: p.id,
        serviceId: Number(serviceSelect.value),
        serviceDate: modal.querySelector('#book-date').value,
        timeSlot: modal.querySelector('#book-slot').value,
        address: modal.querySelector('#book-address').value,
        notes: modal.querySelector('#book-notes').value,
        paymentMethod: modal.querySelector('#book-payment').value
      });

      if (!res.ok) {
        ui.toast(res.error, 'error');
        return;
      }

      ui.closeModal();
      ui.toast(`Booking ${res.booking.bookingCode} confirmed!`, 'success');
      setTimeout(() => {
        window.location.href = 'customer-dashboard.html';
      }, 650);
    });
  }

  function openCompareModal() {
    const selected = state.compareIds.map((id) => api.getProviderById(id)).filter(Boolean);
    if (selected.length < 2) {
      ui.toast('Select at least 2 professionals to compare.', 'info');
      return;
    }

    const modal = ui.openModal({
      title: 'Compare Professionals',
      large: true,
      bodyHtml: `
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Details</th>
                ${selected.map((p) => `<th>${ui.escapeHtml(p.name)}</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Service</strong></td>
                ${selected.map((p) => `<td>${ui.escapeHtml(p.categoryIcon)} ${ui.escapeHtml(p.categoryName)}</td>`).join('')}
              </tr>
              <tr>
                <td><strong>Starting Price</strong></td>
                ${selected.map((p) => `<td><strong>${ui.formatCurrency(p.startingPrice)}</strong></td>`).join('')}
              </tr>
              <tr>
                <td><strong>Rating</strong></td>
                ${selected.map((p) => `<td>⭐ ${p.ratingAvg || 'New'} (${p.reviewCount} reviews)</td>`).join('')}
              </tr>
              <tr>
                <td><strong>Experience</strong></td>
                ${selected.map((p) => `<td>${p.experienceYears} years (${p.completedJobs} jobs)</td>`).join('')}
              </tr>
              <tr>
                <td><strong>Locality</strong></td>
                ${selected.map((p) => `<td>${ui.escapeHtml(p.area)}</td>`).join('')}
              </tr>
              <tr>
                <td><strong>Hours</strong></td>
                ${selected.map((p) => `<td>${ui.escapeHtml(p.workingHours)}</td>`).join('')}
              </tr>
              <tr>
                <td><strong>Book</strong></td>
                ${selected
                  .map(
                    (p) =>
                      `<td><button type="button" class="btn btn-primary btn-sm compare-book-btn" data-id="${p.id}" ${!p.available ? 'disabled' : ''}>Book Now</button></td>`
                  )
                  .join('')}
              </tr>
            </tbody>
          </table>
        </div>
      `
    });

    modal.querySelectorAll('.compare-book-btn').forEach((btn) => {
      btn.addEventListener('click', () => openBookingModal(Number(btn.getAttribute('data-id'))));
    });
  }

  queryInput.addEventListener('input', () => {
    state.query = queryInput.value;
    renderProviders();
  });

  queryInput.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && queryInput.value) {
      queryInput.value = '';
      state.query = '';
      renderProviders();
    }
  });

  sortSelect.addEventListener('change', () => {
    state.sortBy = sortSelect.value;
    renderProviders();
  });

  availCheck.addEventListener('change', () => {
    state.availableOnly = availCheck.checked;
    renderProviders();
  });

  document.getElementById('open-compare-btn').addEventListener('click', openCompareModal);
  document.getElementById('clear-compare-btn').addEventListener('click', () => {
    state.compareIds = [];
    updateCompareTray();
    renderProviders();
  });

  renderCategoryPills();
  renderProviders();

  const bookId = Number(params.get('book'));
  if (bookId) openBookingModal(bookId);
});
