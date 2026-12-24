document.addEventListener('DOMContentLoaded', () => {
  const { api, ui } = window.SC;

  ui.renderNavbar('home');
  ui.renderFooter();

  const categories = api.getCategories(false);
  const categorySelect = document.getElementById('hero-category');
  const categoriesGrid = document.getElementById('home-categories-grid');
  const providersGrid = document.getElementById('home-providers-grid');
  const reviewsGrid = document.getElementById('home-reviews-grid');

  categories.forEach((cat) => {
    const opt = document.createElement('option');
    opt.value = String(cat.id);
    opt.textContent = `${cat.icon} ${cat.name}`;
    categorySelect.appendChild(opt);
  });

  categoriesGrid.innerHTML = categories
    .map(
      (cat, idx) => `
      <a href="services.html?cat=${cat.id}" class="card card-hover category-card reveal delay-${(idx % 3) + 1}">
        <div class="flex items-center justify-between">
          <span class="category-icon">${ui.escapeHtml(cat.icon)}</span>
          <span class="badge badge-neutral">${cat.providerCount} Pros nearby</span>
        </div>
        <div>
          <h3 style="margin:0 0 4px;font-size:17.5px">${ui.escapeHtml(cat.name)}</h3>
          <p class="text-secondary" style="margin:0;font-size:13.5px">${ui.escapeHtml(cat.description)}</p>
        </div>
      </a>
    `
    )
    .join('');

  const featuredProviders = api.getApprovedProviders({ sortBy: 'rating' }).slice(0, 3);
  providersGrid.innerHTML = featuredProviders
    .map(
      (p, idx) => `
      <div class="card card-hover provider-card reveal delay-${idx + 1}">
        <div>
          <div class="flex items-center justify-between gap-2 mb-2">
            <div class="flex items-center gap-2">
              <span class="avatar-circle avatar-lg">${ui.escapeHtml(ui.initials(p.name))}</span>
              <div>
                <h3 style="margin:0;font-size:16px">${ui.escapeHtml(p.name)}</h3>
                <div class="text-muted" style="font-size:13px">${ui.escapeHtml(p.categoryIcon)} ${ui.escapeHtml(p.categoryName)}</div>
              </div>
            </div>
            ${p.verified ? '<span class="badge badge-verified">✓ Verified</span>' : ''}
          </div>
          <p class="text-secondary" style="font-size:13.5px;margin:10px 0">${ui.escapeHtml(p.bio)}</p>
          <div class="provider-meta-row">
            <span>⭐ ${p.ratingAvg || 'New'} (${p.reviewCount})</span>
            <span>• ${p.experienceYears} yrs exp</span>
            <span>• ${ui.escapeHtml(p.area)}</span>
          </div>
        </div>
        <div class="flex items-center justify-between" style="border-top:1px solid var(--border-light);padding-top:14px">
          <div class="provider-price">${ui.formatCurrency(p.startingPrice)} <span>onwards</span></div>
          <a href="services.html?cat=${p.categoryId}&book=${p.id}" class="btn btn-primary btn-sm">Book Now</a>
        </div>
      </div>
    `
    )
    .join('');

  // Render real customer reviews collected from providers
  const allReviews = featuredProviders
    .flatMap((p) => p.reviews.map((r) => ({ ...r, providerName: p.name, categoryName: p.categoryName })))
    .slice(0, 3);

  reviewsGrid.innerHTML = allReviews
    .map(
      (r, idx) => `
      <div class="card reveal delay-${idx + 1}">
        <div class="flex items-center justify-between mb-2">
          <span>${ui.renderStars(r.rating)}</span>
          <span class="badge badge-neutral">${ui.escapeHtml(r.categoryName)}</span>
        </div>
        <p class="text-secondary" style="font-size:14px;margin:0 0 14px">"${ui.escapeHtml(r.comment)}"</p>
        <div class="flex items-center justify-between" style="font-size:13px">
          <strong>${ui.escapeHtml(r.customerName)}</strong>
          <span class="text-muted">Booked ${ui.escapeHtml(r.providerName)}</span>
        </div>
      </div>
    `
    )
    .join('');

  document.getElementById('hero-search-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const q = document.getElementById('hero-query').value.trim();
    const cat = categorySelect.value;
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (cat && cat !== 'ALL') params.set('cat', cat);
    const qs = params.toString();
    window.location.href = qs ? `services.html?${qs}` : 'services.html';
  });

  document.querySelectorAll('[data-quick-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      window.location.href = `services.html?cat=${btn.getAttribute('data-quick-cat')}`;
    });
  });

  ui.initScrollReveal();
});
