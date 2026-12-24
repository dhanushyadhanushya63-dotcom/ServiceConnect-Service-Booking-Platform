document.addEventListener('DOMContentLoaded', () => {
  const { api, ui } = window.SC;

  const user = ui.requireRole(['PROVIDER']);
  if (!user) return;

  ui.renderNavbar('dashboard');
  ui.renderFooter();

  let activeTab = 'requests';
  let jobFilter = 'ALL';

  const availToggle = document.getElementById('prov-avail-toggle');
  const availText = document.getElementById('avail-status-text');
  const profCategorySelect = document.getElementById('prof-category');

  api.getCategories(false).forEach((c) => {
    const opt = document.createElement('option');
    opt.value = String(c.id);
    opt.textContent = `${c.icon} ${c.name}`;
    profCategorySelect.appendChild(opt);
  });

  function refresh() {
    const provider = api.getProviderByUserId(user.id);
    if (!provider) return;

    document.getElementById('prov-welcome').textContent = `${provider.name}`;
    availToggle.checked = Boolean(provider.available);
    availText.textContent = provider.available ? 'Available Today' : 'Unavailable';
    availText.style.color = provider.available ? 'var(--emerald-700)' : 'var(--text-muted)';

    const bannerEl = document.getElementById('prov-approval-banner');
    if (provider.approvalStatus === 'PENDING') {
      bannerEl.innerHTML = `
        <div class="alert-banner alert-warning">
          <div><strong>Verification in progress:</strong> Your profile is being reviewed. Once approved, customers can discover and book you.</div>
          ${ui.statusBadge('PENDING')}
        </div>
      `;
    } else if (provider.approvalStatus === 'REJECTED') {
      bannerEl.innerHTML = `
        <div class="alert-banner alert-warning" style="background:var(--rose-50);border-color:var(--rose-100);color:var(--rose-700)">
          <div><strong>Profile needs attention:</strong> Please update your profile details or contact support.</div>
          ${ui.statusBadge('REJECTED')}
        </div>
      `;
    } else {
      bannerEl.innerHTML = '';
    }

    const bookings = api.getBookingsForProvider(provider.id);
    const pendingRequests = bookings.filter((b) => b.status === 'PENDING');
    const activeJobs = bookings.filter((b) => b.status === 'ACCEPTED' || b.status === 'IN_PROGRESS');
    const completedJobs = bookings.filter((b) => b.status === 'COMPLETED');
    const earnings = completedJobs.reduce((acc, b) => acc + b.amount, 0);

    document.getElementById('count-pending-jobs').textContent = pendingRequests.length;
    document.getElementById('count-all-jobs').textContent = bookings.length;
    document.getElementById('count-services').textContent = provider.services.length;

    document.getElementById('prov-stats').innerHTML = `
      <div class="stat-card">
        <div class="stat-label">New Requests</div>
        <div class="stat-value" style="color:var(--amber-600)">${pendingRequests.length}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Active Jobs</div>
        <div class="stat-value text-brand">${activeJobs.length}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Your Rating</div>
        <div class="stat-value">${provider.ratingAvg || 'New'} ★</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Total Earnings</div>
        <div class="stat-value text-emerald">${ui.formatCurrency(earnings)}</div>
      </div>
    `;

    renderRequests(pendingRequests);
    renderJobs(bookings);
    renderServices(provider);
    populateProfileForm(provider);
  }

  function renderRequests(requests) {
    const container = document.getElementById('prov-requests-list');
    if (!requests.length) {
      container.innerHTML = `<div class="empty-state">No pending requests right now.</div>`;
      return;
    }

    container.innerHTML = requests
      .map(
        (b) => `
        <div class="card anim-fade-up">
          <div class="flex items-center justify-between flex-wrap gap-2">
            <div class="flex items-center gap-2">
              <span class="badge badge-neutral">${ui.escapeHtml(b.bookingCode)}</span>
              <strong style="font-size:16px">${ui.escapeHtml(b.serviceName)}</strong>
            </div>
            <div class="flex items-center gap-2">
              <strong>${ui.formatCurrency(b.amount)}</strong>
              ${ui.statusBadge(b.status)}
            </div>
          </div>

          <div class="grid-2 mt-2" style="gap:10px;font-size:13.5px;color:var(--text-secondary)">
            <div>
              <div><strong>Customer:</strong> ${ui.escapeHtml(b.customerName)} (${ui.escapeHtml(b.customerPhone)})</div>
              <div><strong>Requested Visit:</strong> ${ui.formatDate(b.serviceDate)} • ${ui.escapeHtml(b.timeSlot)}</div>
            </div>
            <div>
              <div><strong>Address:</strong> ${ui.escapeHtml(b.address)}</div>
              ${b.notes ? `<div><strong>Notes:</strong> ${ui.escapeHtml(b.notes)}</div>` : ''}
            </div>
          </div>

          <div class="flex justify-between items-center flex-wrap gap-2 mt-3" style="padding-top:12px;border-top:1px solid var(--border-light)">
            <span class="text-muted" style="font-size:12.5px">Confirm if you're available at this time.</span>
            <div class="flex gap-2">
              <button type="button" class="btn btn-outline-danger btn-sm" data-job-action="REJECTED" data-id="${b.id}">Decline</button>
              <button type="button" class="btn btn-success btn-sm" data-job-action="ACCEPTED" data-id="${b.id}">✓ Accept Job</button>
            </div>
          </div>
        </div>
      `
      )
      .join('');

    bindJobActions(container);
  }

  function renderJobs(allBookings) {
    const container = document.getElementById('prov-jobs-list');
    let list = allBookings.filter((b) => b.status !== 'PENDING');
    if (jobFilter === 'CLOSED') {
      list = list.filter((b) => b.status === 'REJECTED' || b.status === 'CANCELLED');
    } else if (jobFilter !== 'ALL') {
      list = list.filter((b) => b.status === jobFilter);
    }

    if (!list.length) {
      container.innerHTML = `<div class="empty-state">No jobs in this filter.</div>`;
      return;
    }

    container.innerHTML = list
      .map((b) => {
        let actionBtn = '';
        if (b.status === 'ACCEPTED') {
          actionBtn = `<button type="button" class="btn btn-primary btn-sm" data-job-action="IN_PROGRESS" data-id="${b.id}">Start Job</button>`;
        } else if (b.status === 'IN_PROGRESS') {
          actionBtn = `<button type="button" class="btn btn-success btn-sm" data-job-action="COMPLETED" data-id="${b.id}">✓ Mark Completed</button>`;
        }

        return `
          <div class="card">
            <div class="flex items-center justify-between flex-wrap gap-2">
              <div class="flex items-center gap-2">
                <span class="badge badge-neutral">${ui.escapeHtml(b.bookingCode)}</span>
                <strong style="font-size:16px">${ui.escapeHtml(b.serviceName)}</strong>
              </div>
              <div class="flex items-center gap-2">
                <strong>${ui.formatCurrency(b.amount)}</strong>
                ${ui.statusBadge(b.status)}
              </div>
            </div>
            <div class="text-secondary mt-2" style="font-size:13.5px">
              <strong>Customer:</strong> ${ui.escapeHtml(b.customerName)} • ${ui.formatDate(b.serviceDate)} (${ui.escapeHtml(b.timeSlot)})<br />
              <strong>Address:</strong> ${ui.escapeHtml(b.address)}
            </div>
            ${ui.renderBookingTimeline(b.status)}
            ${
              actionBtn
                ? `<div class="flex justify-between items-center mt-3" style="padding-top:12px;border-top:1px solid var(--border-light)">
                    <span class="text-muted" style="font-size:12.5px">Keep your customer updated on progress</span>
                    ${actionBtn}
                  </div>`
                : ''
            }
          </div>
        `;
      })
      .join('');

    bindJobActions(container);
  }

  function bindJobActions(container) {
    container.querySelectorAll('[data-job-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const res = api.updateBookingStatus(Number(btn.getAttribute('data-id')), btn.getAttribute('data-job-action'));
        if (!res.ok) {
          ui.toast(res.error, 'error');
          return;
        }
        ui.toast(`Job ${res.booking.bookingCode} updated.`, 'success');
        refresh();
      });
    });
  }

  function renderServices(provider) {
    const container = document.getElementById('prov-services-list');
    if (!provider.services.length) {
      container.innerHTML = `<div class="empty-state">No services added yet.</div>`;
      return;
    }
    container.innerHTML = provider.services
      .map(
        (s) => `
        <div style="padding:12px;border:1px solid var(--border-light);border-radius:var(--radius-sm);display:flex;justify-content:space-between;align-items:center;gap:12px">
          <div>
            <strong>${ui.escapeHtml(s.name)}</strong>
            <div class="text-muted" style="font-size:12.5px">${ui.escapeHtml(s.description)} • ${s.durationMins} mins</div>
          </div>
          <div class="flex items-center gap-2">
            <strong>${ui.formatCurrency(s.basePrice)}</strong>
            <button type="button" class="btn btn-outline-danger btn-sm" data-del-service="${s.id}">Remove</button>
          </div>
        </div>
      `
      )
      .join('');

    container.querySelectorAll('[data-del-service]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const res = api.deleteProviderService(Number(btn.getAttribute('data-del-service')));
        if (res.ok) {
          ui.toast('Service removed.', 'info');
          refresh();
        }
      });
    });
  }

  function populateProfileForm(provider) {
    profCategorySelect.value = String(provider.categoryId);
    document.getElementById('prof-exp').value = provider.experienceYears;
    document.getElementById('prof-area').value = provider.area;
    document.getElementById('prof-hours').value = provider.workingHours;
    document.getElementById('prof-bio').value = provider.bio;
  }

  availToggle.addEventListener('change', () => {
    const provider = api.getProviderByUserId(user.id);
    if (!provider) return;
    api.updateProviderProfile(provider.id, { available: availToggle.checked });
    ui.toast(availToggle.checked ? 'Marked as Available Today.' : 'Marked as Unavailable.', 'info');
    refresh();
  });

  document.getElementById('add-service-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const provider = api.getProviderByUserId(user.id);
    if (!provider) return;
    const svcName = document.getElementById('svc-name').value.trim();
    if (!svcName) {
      ui.toast('Please enter a valid service name.', 'error');
      return;
    }
    const res = api.addProviderService(provider.id, {
      name: svcName,
      basePrice: document.getElementById('svc-price').value,
      durationMins: document.getElementById('svc-duration').value,
      description: document.getElementById('svc-desc').value
    });
    if (!res.ok) {
      ui.toast(res.error, 'error');
      return;
    }
    e.target.reset();
    document.getElementById('svc-duration').value = '60';
    ui.toast('Service added!', 'success');
    refresh();
  });

  document.getElementById('prov-profile-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const provider = api.getProviderByUserId(user.id);
    if (!provider) return;
    api.updateProviderProfile(provider.id, {
      categoryId: profCategorySelect.value,
      experienceYears: document.getElementById('prof-exp').value,
      area: document.getElementById('prof-area').value,
      workingHours: document.getElementById('prof-hours').value,
      bio: document.getElementById('prof-bio').value
    });
    ui.toast('Profile saved.', 'success');
    refresh();
  });

  document.querySelectorAll('.sidebar-btn[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTab = btn.getAttribute('data-tab');
      document.querySelectorAll('.sidebar-btn[data-tab]').forEach((b) => b.classList.toggle('active', b === btn));
      ['requests', 'jobs', 'services', 'profile'].forEach((t) => {
        document.getElementById(`tab-${t}`).classList.toggle('hidden', t !== activeTab);
      });
    });
  });

  document.querySelectorAll('#prov-job-filters .pill-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      jobFilter = btn.getAttribute('data-status');
      document.querySelectorAll('#prov-job-filters .pill-tab').forEach((b) => b.classList.toggle('active', b === btn));
      refresh();
    });
  });

  refresh();
});
