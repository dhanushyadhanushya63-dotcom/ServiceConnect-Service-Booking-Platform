document.addEventListener('DOMContentLoaded', () => {
  const { api, ui } = window.SC;

  const user = ui.requireRole(['CUSTOMER']);
  if (!user) return;

  ui.renderNavbar('dashboard');
  ui.renderFooter();

  document.getElementById('cust-welcome').textContent = `Hi, ${user.name.split(' ')[0]}`;

  let activeTab = 'bookings';
  let statusFilter = 'ALL';

  function refresh() {
    const bookings = api.getBookingsForCustomer(user.id);
    const complaints = api.getComplaints().filter((c) => c.raisedByUserId === user.id);
    const reviewedBookings = bookings.filter((b) => b.review);

    document.getElementById('count-all-bookings').textContent = bookings.length;
    document.getElementById('count-my-reviews').textContent = reviewedBookings.length;
    document.getElementById('count-my-complaints').textContent = complaints.length;

    const activeCount = bookings.filter((b) => ['PENDING', 'ACCEPTED', 'IN_PROGRESS'].includes(b.status)).length;
    const completedCount = bookings.filter((b) => b.status === 'COMPLETED').length;
    const totalSpent = bookings.filter((b) => b.status === 'COMPLETED').reduce((acc, b) => acc + b.amount, 0);

    document.getElementById('cust-stats').innerHTML = `
      <div class="stat-card">
        <div class="stat-label">Total Bookings</div>
        <div class="stat-value">${bookings.length}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Upcoming / Active</div>
        <div class="stat-value text-brand">${activeCount}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Completed</div>
        <div class="stat-value text-emerald">${completedCount}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Total Spent</div>
        <div class="stat-value">${ui.formatCurrency(totalSpent)}</div>
      </div>
    `;

    renderBookings(bookings);
    renderReviews(reviewedBookings);
    renderComplaints(complaints);
  }

  function renderBookings(allBookings) {
    const listEl = document.getElementById('cust-bookings-list');
    let filtered = allBookings;
    if (statusFilter === 'CLOSED') {
      filtered = allBookings.filter((b) => b.status === 'REJECTED' || b.status === 'CANCELLED');
    } else if (statusFilter !== 'ALL') {
      filtered = allBookings.filter((b) => b.status === statusFilter);
    }

    if (!filtered.length) {
      listEl.innerHTML = `
        <div class="empty-state">
          <h3 style="margin:0 0 6px;color:var(--text-primary)">No bookings found here</h3>
          <p style="margin:0 0 14px">Need an electrician, plumber, or cleaner? Browse trusted pros near you.</p>
          <a href="services.html" class="btn btn-primary">Browse Services</a>
        </div>
      `;
      return;
    }

    listEl.innerHTML = filtered
      .map((b) => {
        const canCancel = b.status === 'PENDING' || b.status === 'ACCEPTED';
        const canReview = b.status === 'COMPLETED' && !b.review;
        return `
          <div class="card anim-fade-up">
            <div class="flex items-center justify-between flex-wrap gap-2">
              <div class="flex items-center gap-2">
                <span class="badge badge-neutral">${ui.escapeHtml(b.bookingCode)}</span>
                <strong style="font-size:16px">${ui.escapeHtml(b.categoryIcon)} ${ui.escapeHtml(b.serviceName)}</strong>
              </div>
              <div class="flex items-center gap-2">
                <strong>${ui.formatCurrency(b.amount)}</strong>
                ${ui.statusBadge(b.status)}
              </div>
            </div>

            <div class="grid-2 mt-2" style="gap:10px;font-size:13.5px;color:var(--text-secondary)">
              <div>
                <div><strong>Professional:</strong> ${ui.escapeHtml(b.providerName)} (${ui.escapeHtml(b.providerArea)})</div>
                <div><strong>Visit Time:</strong> ${ui.formatDate(b.serviceDate)} • ${ui.escapeHtml(b.timeSlot)}</div>
              </div>
              <div>
                <div><strong>Address:</strong> ${ui.escapeHtml(b.address)}</div>
                <div><strong>Payment:</strong> ${b.payment ? `${ui.escapeHtml(b.payment.method)} (${ui.escapeHtml(b.payment.status)})` : '—'}</div>
              </div>
            </div>

            ${b.notes ? `<div class="text-muted mt-1" style="font-size:13px"><strong>Notes:</strong> ${ui.escapeHtml(b.notes)}</div>` : ''}

            ${ui.renderBookingTimeline(b.status)}

            ${
              b.review
                ? `<div style="margin-top:12px;padding:10px 12px;background:var(--emerald-50);border-radius:var(--radius-sm);font-size:13px">
                    <strong>Your Review:</strong> ${ui.renderStars(b.review.rating)} — "${ui.escapeHtml(b.review.comment)}"
                  </div>`
                : ''
            }

            <div class="flex items-center justify-between flex-wrap gap-2 mt-3" style="padding-top:12px;border-top:1px solid var(--border-light)">
              <span class="text-muted" style="font-size:12px">Updated ${ui.formatDate(b.updatedAt)}</span>
              <div class="flex flex-wrap gap-2">
                ${canCancel ? `<button type="button" class="btn btn-outline-danger btn-sm" data-cancel-booking="${b.id}">Cancel Booking</button>` : ''}
                ${canReview ? `<button type="button" class="btn btn-success btn-sm" data-review-booking="${b.id}">★ Rate Service</button>` : ''}
                <button type="button" class="btn btn-ghost btn-sm" data-report-booking="${b.id}">Need Help?</button>
              </div>
            </div>
          </div>
        `;
      })
      .join('');

    listEl.querySelectorAll('[data-cancel-booking]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const res = api.updateBookingStatus(Number(btn.getAttribute('data-cancel-booking')), 'CANCELLED');
        if (!res.ok) {
          ui.toast(res.error, 'error');
          return;
        }
        ui.toast('Booking cancelled.', 'info');
        refresh();
      });
    });

    listEl.querySelectorAll('[data-review-booking]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.getAttribute('data-review-booking'));
        openReviewModal(allBookings.find((b) => b.id === id));
      });
    });

    listEl.querySelectorAll('[data-report-booking]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.getAttribute('data-report-booking'));
        openComplaintModal(allBookings.find((b) => b.id === id));
      });
    });
  }

  function renderReviews(reviewedBookings) {
    const container = document.getElementById('cust-reviews-list');
    if (!reviewedBookings.length) {
      container.innerHTML = `<div class="empty-state" style="grid-column:1 / -1">You haven't reviewed any completed services yet.</div>`;
      return;
    }
    container.innerHTML = reviewedBookings
      .map(
        (b) => `
        <div class="card">
          <div class="flex items-center justify-between mb-1">
            <strong>${ui.escapeHtml(b.serviceName)}</strong>
            <span>${ui.renderStars(b.review.rating)}</span>
          </div>
          <div class="text-muted mb-2" style="font-size:13px">${ui.escapeHtml(b.providerName)} • ${ui.escapeHtml(b.bookingCode)}</div>
          <p class="text-secondary" style="margin:0;font-size:14px">"${ui.escapeHtml(b.review.comment)}"</p>
        </div>
      `
      )
      .join('');
  }

  function renderComplaints(complaints) {
    const container = document.getElementById('cust-complaints-list');
    if (!complaints.length) {
      container.innerHTML = `<div class="empty-state">No support tickets yet. Click "Need Help?" on any booking if something needs attention.</div>`;
      return;
    }
    container.innerHTML = complaints
      .map(
        (c) => `
        <div class="card">
          <div class="flex items-center justify-between gap-2 mb-1">
            <strong>${ui.escapeHtml(c.subject)}</strong>
            ${ui.statusBadge(c.status)}
          </div>
          <div class="text-muted mb-2" style="font-size:12.5px">Booking ${ui.escapeHtml(c.bookingCode)} • ${ui.formatDate(c.createdAt)}</div>
          <p class="text-secondary" style="margin:0;font-size:14px">${ui.escapeHtml(c.description)}</p>
          ${
            c.resolutionNote
              ? `<div class="mt-2" style="padding:10px 12px;background:var(--emerald-50);border-radius:var(--radius-sm);font-size:13px">
                  <strong>Support Response:</strong> ${ui.escapeHtml(c.resolutionNote)}
                </div>`
              : ''
          }
        </div>
      `
      )
      .join('');
  }

  function openReviewModal(booking) {
    let selectedRating = 5;
    const modal = ui.openModal({
      title: `Rate ${booking.providerName}`,
      bodyHtml: `
        <p class="text-secondary" style="margin-top:0;font-size:14px">How was your experience for <strong>${ui.escapeHtml(booking.serviceName)}</strong>?</p>
        <form id="review-form">
          <div class="form-group">
            <label class="form-label">Rating</label>
            <div class="star-picker">
              ${[1, 2, 3, 4, 5].map((n) => `<button type="button" class="star-btn active" data-val="${n}">★</button>`).join('')}
            </div>
          </div>
          <div class="form-group">
            <label class="form-label" for="review-comment">Your Review</label>
            <textarea id="review-comment" class="form-control" rows="3" minlength="8" placeholder="Share punctuality, quality of work, and pricing..." required></textarea>
          </div>
          <button type="submit" class="btn btn-primary" style="width:100%">Submit Review</button>
        </form>
      `
    });

    const stars = modal.querySelectorAll('.star-btn');
    stars.forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedRating = Number(btn.getAttribute('data-val'));
        stars.forEach((s) => s.classList.toggle('active', Number(s.getAttribute('data-val')) <= selectedRating));
      });
    });

    modal.querySelector('#review-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const res = api.submitReview({
        bookingId: booking.id,
        customerId: user.id,
        rating: selectedRating,
        comment: modal.querySelector('#review-comment').value
      });
      if (!res.ok) {
        ui.toast(res.error, 'error');
        return;
      }
      ui.closeModal();
      ui.toast('Thank you for your review!', 'success');
      refresh();
    });
  }

  function openComplaintModal(booking) {
    const modal = ui.openModal({
      title: `Help with ${booking.bookingCode}`,
      bodyHtml: `
        <form id="complaint-form">
          <div class="form-group">
            <label class="form-label" for="comp-subject">What went wrong?</label>
            <input type="text" id="comp-subject" class="form-control" placeholder="e.g. Delayed arrival or billing question" required />
          </div>
          <div class="form-group">
            <label class="form-label" for="comp-desc">Details</label>
            <textarea id="comp-desc" class="form-control" rows="3" minlength="10" placeholder="Tell us how we can help..." required></textarea>
          </div>
          <button type="submit" class="btn btn-primary" style="width:100%">Send to Support</button>
        </form>
      `
    });

    modal.querySelector('#complaint-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const res = api.createComplaint({
        bookingId: booking.id,
        raisedByUserId: user.id,
        subject: modal.querySelector('#comp-subject').value,
        description: modal.querySelector('#comp-desc').value
      });
      if (!res.ok) {
        ui.toast(res.error, 'error');
        return;
      }
      ui.closeModal();
      ui.toast('Support ticket created. Our team will respond shortly.', 'success');
      refresh();
    });
  }

  document.querySelectorAll('.sidebar-btn[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTab = btn.getAttribute('data-tab');
      document.querySelectorAll('.sidebar-btn[data-tab]').forEach((b) => b.classList.toggle('active', b === btn));
      ['bookings', 'reviews', 'complaints'].forEach((t) => {
        document.getElementById(`tab-${t}`).classList.toggle('hidden', t !== activeTab);
      });
    });
  });

  document.querySelectorAll('#booking-status-filters .pill-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      statusFilter = btn.getAttribute('data-status');
      document.querySelectorAll('#booking-status-filters .pill-tab').forEach((b) => b.classList.toggle('active', b === btn));
      refresh();
    });
  });

  refresh();
});
