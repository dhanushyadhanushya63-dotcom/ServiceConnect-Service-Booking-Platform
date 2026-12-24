document.addEventListener('DOMContentLoaded', () => {
  const { api, ui } = window.SC;

  ui.renderNavbar('register');
  ui.renderFooter();

  const existingUser = api.getCurrentUser();
  if (existingUser) {
    window.location.href = ui.dashboardUrlForRole(existingUser.role);
    return;
  }

  const regRoleInput = document.getElementById('reg-role');
  const providerFields = document.getElementById('provider-extra-fields');
  const regCategory = document.getElementById('reg-category');
  const roleCards = document.querySelectorAll('#role-choice-grid .role-choice-card');
  const passInput = document.getElementById('reg-password');
  const togglePassBtn = document.getElementById('toggle-reg-pass');

  api.getCategories(false).forEach((c) => {
    const opt = document.createElement('option');
    opt.value = String(c.id);
    opt.textContent = `${c.icon} ${c.name}`;
    regCategory.appendChild(opt);
  });

  function selectRole(role) {
    const normalized = role && role.toUpperCase() === 'PROVIDER' ? 'PROVIDER' : 'CUSTOMER';
    regRoleInput.value = normalized;
    roleCards.forEach((card) => {
      const active = card.getAttribute('data-role') === normalized;
      card.classList.toggle('selected', active);
      card.setAttribute('aria-pressed', String(active));
    });
    providerFields.classList.toggle('hidden', normalized !== 'PROVIDER');
  }

  const params = new URLSearchParams(window.location.search);
  if (params.get('role') === 'provider') {
    selectRole('PROVIDER');
  }

  roleCards.forEach((card) => {
    card.addEventListener('click', () => selectRole(card.getAttribute('data-role')));
  });

  togglePassBtn.addEventListener('click', () => {
    const isHidden = passInput.type === 'password';
    passInput.type = isHidden ? 'text' : 'password';
    togglePassBtn.textContent = isHidden ? 'Hide' : 'Show';
  });

  document.getElementById('register-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const res = api.register({
      role: regRoleInput.value,
      name: document.getElementById('reg-name').value,
      phone: document.getElementById('reg-phone').value,
      email: document.getElementById('reg-email').value,
      password: passInput.value,
      city: document.getElementById('reg-city').value.trim(),
      categoryId: regCategory.value,
      experienceYears: document.getElementById('reg-exp').value,
      area: document.getElementById('reg-area').value.trim(),
      serviceName: document.getElementById('reg-service-name').value,
      basePrice: document.getElementById('reg-service-price').value,
      bio: document.getElementById('reg-bio').value
    });

    if (!res.ok) {
      ui.toast(res.error, 'error');
      return;
    }

    ui.toast('Welcome to ServiceConnect! Your account is ready.', 'success');
    setTimeout(() => {
      window.location.href = ui.dashboardUrlForRole(res.user.role);
    }, 450);
  });
});
