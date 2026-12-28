/**
 * ServiceConnect Shared UI Components, Scroll Animations & Helpers
 */
(function (global) {
  'use strict';

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatCurrency(amount) {
    const raw = Number(amount);
    const num = Number.isFinite(raw) ? raw : 0;
    return '₹' + num.toLocaleString('en-IN');
  }

  function formatDate(dateStr) {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return escapeHtml(dateStr);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  function initials(name) {
    return String(name || 'SC')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => (part[0] ? part[0].toUpperCase() : ''))
      .join('');
  }

  function dashboardUrlForRole(role) {
    if (role === 'PROVIDER') return 'provider-dashboard.html';
    if (role === 'ADMIN') return 'admin-dashboard.html';
    return 'customer-dashboard.html';
  }

  function dashboardLabelForRole(role) {
    if (role === 'PROVIDER') return 'Pro Workspace';
    if (role === 'ADMIN') return 'Admin Panel';
    return 'My Bookings';
  }

  function statusBadge(status) {
    const map = {
      PENDING: { cls: 'badge-pending', label: 'Requested' },
      ACCEPTED: { cls: 'badge-accepted', label: 'Confirmed' },
      IN_PROGRESS: { cls: 'badge-in-progress', label: 'In Progress' },
      COMPLETED: { cls: 'badge-completed', label: 'Completed' },
      REJECTED: { cls: 'badge-rejected', label: 'Declined' },
      CANCELLED: { cls: 'badge-cancelled', label: 'Cancelled' },
      APPROVED: { cls: 'badge-completed', label: 'Approved' },
      OPEN: { cls: 'badge-pending', label: 'Open' },
      IN_REVIEW: { cls: 'badge-accepted', label: 'In Review' },
      RESOLVED: { cls: 'badge-completed', label: 'Resolved' },
      ACTIVE: { cls: 'badge-completed', label: 'Active' },
      SUSPENDED: { cls: 'badge-rejected', label: 'Suspended' },
      PAID: { cls: 'badge-completed', label: 'Paid' },
      REFUNDED: { cls: 'badge-neutral', label: 'Refunded' }
    };
    const meta = map[status] || { cls: 'badge-neutral', label: status };
    return `<span class="badge ${meta.cls}">${escapeHtml(meta.label)}</span>`;
  }

  function renderBookingTimeline(status) {
    if (status === 'REJECTED' || status === 'CANCELLED') {
      return `
        <div class="status-tracker">
          <div class="tracker-node done"><span class="tracker-dot"></span>Requested</div>
          <div class="tracker-line"></div>
          <div class="tracker-node" style="color:var(--rose-700)">
            <span class="tracker-dot" style="background:var(--rose-600)"></span>${status === 'REJECTED' ? 'Declined by Professional' : 'Cancelled'}
          </div>
        </div>
      `;
    }

    const stages = ['PENDING', 'ACCEPTED', 'IN_PROGRESS', 'COMPLETED'];
    const labels = ['Requested', 'Confirmed', 'On the Job', 'Completed'];
    const currentIdx = stages.indexOf(status);

    return `
      <div class="status-tracker" aria-label="Booking progress">
        ${stages
          .map((stage, idx) => {
            const isDone = idx < currentIdx || (status === 'COMPLETED' && idx === currentIdx);
            const isCurrent = idx === currentIdx && status !== 'COMPLETED';
            const cls = isDone ? 'done' : isCurrent ? 'current' : '';
            const line =
              idx < stages.length - 1
                ? `<div class="tracker-line ${idx < currentIdx ? 'done' : ''}"></div>`
                : '';
            return `<div class="tracker-node ${cls}"><span class="tracker-dot"></span>${labels[idx]}</div>${line}`;
          })
          .join('')}
      </div>
    `;
  }

  function renderStars(rating) {
    const val = Math.round(Number(rating) || 0);
    let out = '';
    for (let i = 1; i <= 5; i++) {
      out += i <= val ? '★' : '☆';
    }
    return `<span style="color:#f59e0b;letter-spacing:1px">${out}</span>`;
  }

  /* ---------- Scroll Reveal Animations ---------- */
  function initScrollReveal() {
    const items = document.querySelectorAll('.reveal');
    if (!items.length) return;

    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    items.forEach((el) => observer.observe(el));
  }

  /* ---------- Toast System ---------- */
  function ensureToastContainer() {
    let el = document.getElementById('sc-toast-container');
    if (!el) {
      el = document.createElement('div');
      el.id = 'sc-toast-container';
      el.className = 'toast-container';
      document.body.appendChild(el);
    }
    return el;
  }

  function toast(message, type = 'info') {
    const container = ensureToastContainer();
    while (container.children.length >= 3) {
      container.firstElementChild.remove();
    }
    const item = document.createElement('div');
    item.className = `toast ${type}`;
    const icon = type === 'success' ? '✓' : type === 'error' ? '!' : '•';
    item.innerHTML = `<span style="font-weight:800">${icon}</span><span>${escapeHtml(message)}</span>`;
    container.appendChild(item);
    setTimeout(() => {
      item.style.opacity = '0';
      item.style.transform = 'translateY(-6px)';
      item.style.transition = '180ms ease';
      setTimeout(() => item.remove(), 200);
    }, 3200);
  }

  /* ---------- Modal System ---------- */
  function openModal({ title, bodyHtml, large = false }) {
    closeModal();
    const backdrop = document.createElement('div');
    backdrop.id = 'sc-modal-backdrop';
    backdrop.className = 'modal-backdrop';
    backdrop.innerHTML = `
      <div class="modal-card ${large ? 'modal-lg' : ''}" role="dialog" aria-modal="true">
        <div class="modal-header">
          <h3>${escapeHtml(title)}</h3>
          <button type="button" class="modal-close" aria-label="Close modal">&times;</button>
        </div>
        <div class="modal-body">${bodyHtml}</div>
      </div>
    `;
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop || e.target.closest('.modal-close')) {
        closeModal();
      }
    });
    document.body.appendChild(backdrop);
    return backdrop;
  }

  function closeModal() {
    const existing = document.getElementById('sc-modal-backdrop');
    if (existing) existing.remove();
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  /* ---------- Consumer Navbar & Footer ---------- */
  function renderNavbar(activePage) {
    const target = document.getElementById('app-navbar');
    if (!target) return;

    const user = global.SC.api.getCurrentUser();
    const dashUrl = user ? dashboardUrlForRole(user.role) : 'login.html';
    const dashLabel = user ? dashboardLabelForRole(user.role) : '';

    target.innerHTML = `
      <header class="navbar">
        <div class="container navbar-inner">
          <a href="index.html" class="brand">
            <span class="brand-mark">SC</span>
            <span>ServiceConnect</span>
          </a>

          <nav class="nav-links" id="sc-nav-links">
            <a href="index.html" class="nav-link ${activePage === 'home' ? 'active' : ''}">Home</a>
            <a href="services.html" class="nav-link ${activePage === 'services' ? 'active' : ''}">Services</a>
            <a href="index.html#how-it-works" class="nav-link">How It Works</a>
            ${
              user
                ? `<a href="${dashUrl}" class="nav-link ${activePage === 'dashboard' ? 'active' : ''}">${dashLabel}</a>`
                : `<a href="register.html?role=provider" class="nav-link">Become a Pro</a>`
            }
          </nav>

          <div class="nav-actions">
            ${
              user
                ? `
                  <a href="${dashUrl}" class="nav-user-pill" title="Open ${dashLabel}">
                    <span class="avatar-circle">${escapeHtml(initials(user.name))}</span>
                    <span>${escapeHtml(user.name.split(' ')[0])}</span>
                  </a>
                  <button type="button" class="btn btn-secondary btn-sm" id="sc-logout-btn">Log Out</button>
                `
                : `
                  <a href="login.html" class="btn btn-ghost btn-sm ${activePage === 'login' ? 'text-brand' : ''}">Log In</a>
                  <a href="register.html" class="btn btn-primary btn-sm">Sign Up</a>
                `
            }
            <button type="button" class="mobile-menu-btn" id="sc-mobile-menu-btn" aria-label="Toggle menu">☰</button>
          </div>
        </div>
      </header>
    `;

    const menuBtn = document.getElementById('sc-mobile-menu-btn');
    const navLinks = document.getElementById('sc-nav-links');
    if (menuBtn && navLinks) {
      menuBtn.addEventListener('click', () => navLinks.classList.toggle('open'));
      navLinks.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => navLinks.classList.remove('open'));
      });
    }

    const logoutBtn = document.getElementById('sc-logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        global.SC.api.logout();
        toast('You have been logged out.', 'info');
        setTimeout(() => {
          window.location.href = 'index.html';
        }, 300);
      });
    }
  }

  function renderFooter() {
    const target = document.getElementById('app-footer');
    if (!target) return;

    target.innerHTML = `
      <footer class="footer">
        <div class="container">
          <div class="footer-grid">
            <div>
              <a href="index.html" class="brand mb-2">
                <span class="brand-mark">SC</span>
                <span>ServiceConnect</span>
              </a>
              <p class="text-muted" style="font-size:13.5px;max-width:300px;margin:8px 0 0">
                Trusted local professionals for home repairs, electrical work, plumbing, deep cleaning, and appliance care.
              </p>
            </div>
            <div class="footer-col">
              <h4>Popular Services</h4>
              <a href="services.html?cat=1">Electricians</a>
              <a href="services.html?cat=2">Plumbers</a>
              <a href="services.html?cat=3">Home Cleaning</a>
              <a href="services.html?cat=4">AC &amp; Appliance Repair</a>
            </div>
            <div class="footer-col">
              <h4>For Customers</h4>
              <a href="services.html">Browse Professionals</a>
              <a href="index.html#how-it-works">How Booking Works</a>
              <a href="login.html">Track Your Booking</a>
              <a href="register.html">Create Free Account</a>
            </div>
            <div class="footer-col">
              <h4>For Professionals</h4>
              <a href="register.html?role=provider">Join as a Service Pro</a>
              <a href="login.html">Partner Sign In</a>
            </div>
          </div>

          <div class="footer-bottom">
            <span>© 2026 ServiceConnect. Verified Local Home Services.</span>
            <span>Need help? support@serviceconnect.in</span>
          </div>
        </div>
      </footer>
    `;
  }

  function requireRole(allowedRoles) {
    const user = global.SC.api.getCurrentUser();
    if (!user) {
      window.location.href = 'login.html';
      return null;
    }
    if (allowedRoles && !allowedRoles.includes(user.role)) {
      window.location.href = dashboardUrlForRole(user.role);
      return null;
    }
    return user;
  }

  global.SC = global.SC || {};
  global.SC.ui = {
    escapeHtml,
    formatCurrency,
    formatDate,
    initials,
    dashboardUrlForRole,
    dashboardLabelForRole,
    statusBadge,
    renderBookingTimeline,
    renderStars,
    initScrollReveal,
    toast,
    openModal,
    closeModal,
    renderNavbar,
    renderFooter,
    requireRole
  };
})(window);
