document.addEventListener('DOMContentLoaded', () => {
  const { api, ui } = window.SC;

  ui.renderNavbar('login');
  ui.renderFooter();

  const existingUser = api.getCurrentUser();
  if (existingUser) {
    window.location.href = ui.dashboardUrlForRole(existingUser.role);
    return;
  }

  const passInput = document.getElementById('login-password');
  const togglePassBtn = document.getElementById('toggle-login-pass');
  togglePassBtn.addEventListener('click', () => {
    const isHidden = passInput.type === 'password';
    passInput.type = isHidden ? 'text' : 'password';
    togglePassBtn.textContent = isHidden ? 'Hide' : 'Show';
  });

  document.getElementById('login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const res = api.login(
      document.getElementById('login-email').value.trim(),
      passInput.value
    );
    if (!res.ok) {
      ui.toast(res.error, 'error');
      return;
    }
    ui.toast(`Welcome back, ${res.user.name}!`, 'success');
    setTimeout(() => {
      window.location.href = ui.dashboardUrlForRole(res.user.role);
    }, 350);
  });

  const sampleToggle = document.getElementById('toggle-sample-accounts');
  const samplePanel = document.getElementById('sample-accounts-panel');
  sampleToggle.addEventListener('click', () => {
    samplePanel.classList.toggle('hidden');
  });

  document.querySelectorAll('[data-demo-role]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const role = btn.getAttribute('data-demo-role');
      const res = api.loginAsDemo(role);
      if (res.ok) {
        ui.toast(`Signed in as ${res.user.name}`, 'success');
        setTimeout(() => {
          window.location.href = ui.dashboardUrlForRole(role);
        }, 350);
      }
    });
  });
});
