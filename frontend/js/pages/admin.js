document.addEventListener('DOMContentLoaded', () => {
  const { api, ui } = window.SC;

  const user = ui.requireRole(['ADMIN']);
  if (!user) return;

  ui.renderNavbar('dashboard');
  ui.renderFooter();

  let activeTab = 'approvals';
  let bookingFilter = 'ALL';

  function refresh() {
    const report = api.getAdminReport();
    const providers = api.getAllProvidersForAdmin();
    const bookings = api.getAllBookings();
    const categories = api.getCategories(true);
    const users = api.getAllUsers();
    const complaints = api.getComplaints();

    document.getElementById('admin-count-approvals').textContent = report.pendingApprovals;
    document.getElementById('admin-count-bookings').textContent = report.totalBookings;
    document.getElementById('admin-count-categories').textContent = categories.length;
    document.getElementById('admin-count-users').textContent = report.totalUsers;
    document.getElementById('admin-count-complaints').textContent = report.openComplaints;

    document.getElementById('admin-stats').innerHTML = `
      <div class="stat-card">
        <div class="stat-label">Pending Approvals</div>
        <div class="stat-value" style="color:var(--amber-600)">${report.pendingApprovals}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Total Bookings</div>
        <div class="stat-value text-brand">${report.totalBookings}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Gross Revenue</div>
        <div class="stat-value">${ui.formatCurrency(report.grossRevenue)}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Platform Commission</div>
        <div class="stat-value text-emerald">${ui.formatCurrency(report.platformCommission)}</div>
      </div>
    `;

    renderProviders(providers);
    renderBookings(bookings);
    renderCategories(categories);
    renderUsers(users);
    renderComplaints(complaints);
    renderReports(report);
  }

  function renderProviders(providers) {
    const container = document.getElementById('admin-providers-list');
    const sorted = [...providers].sort((a, b) => {
      if (a.approvalStatus === 'PENDING' && b.approvalStatus !== 'PENDING') return -1;
      if (b.approvalStatus === 'PENDING' && a.approvalStatus !== 'PENDING') return 1;
      return b.id - a.id;
    });

    if (!sorted.length) {
      container.innerHTML = `<div class="empty-state">No professionals registered yet.</div>`;
      return;
    }

    container.innerHTML = sorted
      .map(
        (p) => `
        <div class="card">
          <div class="flex items-center justify-between flex-wrap gap-2">
            <div class="flex items-center gap-3">
              <span class="avatar-circle avatar-lg">${ui.escapeHtml(ui.initials(p.name))}</span>
              <div>
                <div class="flex items-center gap-2">
                  <strong style="font-size:16px">${ui.escapeHtml(p.name)}</strong>
                  ${ui.statusBadge(p.approvalStatus)}
                </div>
                <div class="text-muted" style="font-size:13px">
                  ${ui.escapeHtml(p.categoryIcon)} ${ui.escapeHtml(p.categoryName)} • ${p.experienceYears} yrs exp • 📍 ${ui.escapeHtml(p.area)}, ${ui.escapeHtml(p.city)}
                </div>
              </div>
            </div>
            <div class="flex gap-2">
              ${
                p.approvalStatus !== 'APPROVED'
                  ? `<button type="button" class="btn btn-success btn-sm" data-approve-provider="${p.id}" data-status="APPROVED">✓ Approve</button>`
                  : ''
              }
              ${
                p.approvalStatus !== 'REJECTED'
                  ? `<button type="button" class="btn btn-outline-danger btn-sm" data-approve-provider="${p.id}" data-status="REJECTED">Reject</button>`
                  : ''
              }
            </div>
          </div>
          <p class="text-secondary mt-2" style="margin-bottom:0;font-size:13.5px">${ui.escapeHtml(p.bio)}</p>
        </div>
      `
      )
      .join('');

    container.querySelectorAll('[data-approve-provider]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const res = api.updateProviderApproval(Number(btn.getAttribute('data-approve-provider')), btn.getAttribute('data-status'));
        if (res.ok) {
          ui.toast(`${res.provider.name} updated.`, 'success');
          refresh();
        }
      });
    });
  }

  function renderBookings(bookings) {
    const tbody = document.getElementById('admin-bookings-tbody');
    const filtered = bookingFilter === 'ALL' ? bookings : bookings.filter((b) => b.status === bookingFilter);

    if (!filtered.length) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:28px;color:var(--text-muted)">No bookings match this filter.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered
      .map(
        (b) => `
        <tr>
          <td><strong>${ui.escapeHtml(b.bookingCode)}</strong></td>
          <td>${ui.escapeHtml(b.categoryIcon)} ${ui.escapeHtml(b.serviceName)}</td>
          <td>${ui.escapeHtml(b.customerName)}</td>
          <td>${ui.escapeHtml(b.providerName)}</td>
          <td>${ui.formatDate(b.serviceDate)}<div class="text-muted" style="font-size:12px">${ui.escapeHtml(b.timeSlot)}</div></td>
          <td><strong>${ui.formatCurrency(b.amount)}</strong></td>
          <td>${ui.statusBadge(b.status)}</td>
        </tr>
      `
      )
      .join('');
  }

  function renderCategories(categories) {
    const container = document.getElementById('admin-categories-list');
    container.innerHTML = categories
      .map(
        (c) => `
        <div style="padding:12px;border:1px solid var(--border-light);border-radius:var(--radius-sm);display:flex;justify-content:space-between;align-items:center;gap:12px">
          <div>
            <strong>${ui.escapeHtml(c.icon)} ${ui.escapeHtml(c.name)}</strong>
            <div class="text-muted" style="font-size:12.5px">${ui.escapeHtml(c.description)}</div>
          </div>
          <div class="flex items-center gap-2">
            <span class="badge ${c.active ? 'badge-completed' : 'badge-neutral'}">${c.active ? 'Active' : 'Hidden'}</span>
            <button type="button" class="btn btn-secondary btn-sm" data-toggle-cat="${c.id}">${c.active ? 'Disable' : 'Enable'}</button>
          </div>
        </div>
      `
      )
      .join('');

    container.querySelectorAll('[data-toggle-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const res = api.toggleCategory(Number(btn.getAttribute('data-toggle-cat')));
        if (res.ok) {
          ui.toast(`Category "${res.category.name}" updated.`, 'info');
          refresh();
        }
      });
    });
  }

  function renderUsers(users) {
    const tbody = document.getElementById('admin-users-tbody');
    tbody.innerHTML = users
      .map(
        (u) => `
        <tr>
          <td><strong>${ui.escapeHtml(u.name)}</strong></td>
          <td>${ui.escapeHtml(u.email)}</td>
          <td><span class="badge badge-role">${ui.escapeHtml(u.role)}</span></td>
          <td>${ui.escapeHtml(u.city)}</td>
          <td>${ui.statusBadge(u.status)}</td>
          <td>
            ${
              u.role === 'ADMIN'
                ? '<span class="text-muted" style="font-size:12.5px">Protected</span>'
                : `<button type="button" class="btn btn-secondary btn-sm" data-toggle-user="${u.id}">${u.status === 'ACTIVE' ? 'Suspend' : 'Activate'}</button>`
            }
          </td>
        </tr>
      `
      )
      .join('');

    tbody.querySelectorAll('[data-toggle-user]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const res = api.toggleUserStatus(Number(btn.getAttribute('data-toggle-user')));
        if (!res.ok) {
          ui.toast(res.error, 'error');
          return;
        }
        ui.toast(`${res.user.name} is now ${res.user.status}.`, 'info');
        refresh();
      });
    });
  }

  function renderComplaints(complaints) {
    const container = document.getElementById('admin-complaints-list');
    if (!complaints.length) {
      container.innerHTML = `<div class="empty-state">No support tickets logged.</div>`;
      return;
    }

    container.innerHTML = complaints
      .map(
        (c) => `
        <div class="card">
          <div class="flex items-center justify-between flex-wrap gap-2">
            <div>
              <strong style="font-size:16px">${ui.escapeHtml(c.subject)}</strong>
              <div class="text-muted" style="font-size:12.5px">${ui.escapeHtml(c.userName)} • Booking ${ui.escapeHtml(c.bookingCode)} • ${ui.formatDate(c.createdAt)}</div>
            </div>
            ${ui.statusBadge(c.status)}
          </div>
          <p class="text-secondary mt-2" style="font-size:14px">${ui.escapeHtml(c.description)}</p>
          ${
            c.resolutionNote
              ? `<div class="mb-2" style="padding:10px 12px;background:var(--emerald-50);border-radius:var(--radius-sm);font-size:13px">
                  <strong>Resolution:</strong> ${ui.escapeHtml(c.resolutionNote)}
                </div>`
              : ''
          }
          ${
            c.status !== 'RESOLVED'
              ? `<div class="flex gap-2 mt-2"><button type="button" class="btn btn-primary btn-sm" data-resolve-comp="${c.id}">Resolve Ticket</button></div>`
              : ''
          }
        </div>
      `
      )
      .join('');

    container.querySelectorAll('[data-resolve-comp]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.getAttribute('data-resolve-comp'));
        const modal = ui.openModal({
          title: 'Resolve Support Ticket',
          bodyHtml: `
            <form id="resolve-comp-form">
              <div class="form-group">
                <label class="form-label" for="res-status">Status</label>
                <select id="res-status" class="form-control">
                  <option value="RESOLVED">Resolved</option>
                  <option value="IN_REVIEW">In Review</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="res-note">Response</label>
                <textarea id="res-note" class="form-control" rows="3" placeholder="Enter resolution details..." required></textarea>
              </div>
              <button type="submit" class="btn btn-success" style="width:100%">Save Resolution</button>
            </form>
          `
        });

        modal.querySelector('#resolve-comp-form').addEventListener('submit', (e) => {
          e.preventDefault();
          api.resolveComplaint(id, modal.querySelector('#res-status').value, modal.querySelector('#res-note').value);
          ui.closeModal();
          ui.toast('Ticket updated.', 'success');
          refresh();
        });
      });
    });
  }

  function renderReports(report) {
    const maxCatBookings = Math.max(1, ...report.categoryBreakdown.map((c) => c.bookingsCount));
    const maxStatus = Math.max(1, ...report.statusBreakdown.map((s) => s.count));

    document.getElementById('admin-reports-grid').innerHTML = `
      <div class="card">
        <h3 style="margin:0 0 14px">Category Demand &amp; Revenue</h3>
        ${report.categoryBreakdown
          .map((c) => {
            const pct = Math.round((c.bookingsCount / maxCatBookings) * 100);
            return `
              <div class="bar-row">
                <span>${ui.escapeHtml(c.icon)} ${ui.escapeHtml(c.name)}</span>
                <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
                <strong style="text-align:right">${c.bookingsCount} (${ui.formatCurrency(c.revenue)})</strong>
              </div>
            `;
          })
          .join('')}
      </div>

      <div class="card">
        <h3 style="margin:0 0 14px">Booking Status Breakdown</h3>
        ${report.statusBreakdown
          .map((s) => {
            const pct = Math.round((s.count / maxStatus) * 100);
            return `
              <div class="bar-row">
                <span>${ui.statusBadge(s.status)}</span>
                <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
                <strong style="text-align:right">${s.count}</strong>
              </div>
            `;
          })
          .join('')}
      </div>
    `;
  }

  document.getElementById('add-category-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const res = api.addCategory({
      name: document.getElementById('cat-name').value,
      icon: document.getElementById('cat-icon').value,
      description: document.getElementById('cat-desc').value
    });
    if (!res.ok) {
      ui.toast(res.error, 'error');
      return;
    }
    e.target.reset();
    document.getElementById('cat-icon').value = '🛠️';
    ui.toast(`Category "${res.category.name}" added!`, 'success');
    refresh();
  });

  document.querySelectorAll('.sidebar-btn[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTab = btn.getAttribute('data-tab');
      document.querySelectorAll('.sidebar-btn[data-tab]').forEach((b) => b.classList.toggle('active', b === btn));
      ['approvals', 'bookings', 'categories', 'users', 'complaints', 'reports'].forEach((t) => {
        document.getElementById(`tab-${t}`).classList.toggle('hidden', t !== activeTab);
      });
    });
  });

  document.querySelectorAll('#admin-booking-filters .pill-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      bookingFilter = btn.getAttribute('data-status');
      document.querySelectorAll('#admin-booking-filters .pill-tab').forEach((b) => b.classList.toggle('active', b === btn));
      refresh();
    });
  });

  refresh();
});
