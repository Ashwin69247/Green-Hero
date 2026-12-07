/* Demo login for all four role login pages (was missing from the shared ZIP).
   Validates the inputs and routes to portal.html with the role. No real authentication. */
(() => {
  const form = document.querySelector('.role-login-form');
  if (!form) return;
  const role = form.dataset.role || document.body.dataset.role || 'customer';
  const status = form.querySelector('.auth-status');
  const setStatus = (msg, ok) => { status.textContent = msg; status.style.color = ok ? 'var(--green)' : 'var(--orange)'; };

  if (new URLSearchParams(location.search).get('loggedout')) setStatus('You have been logged out.', true);

  form.querySelector('.password-toggle')?.addEventListener('click', e => {
    const input = form.password;
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    e.currentTarget.textContent = show ? 'Hide' : 'Show';
    e.currentTarget.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
  });
  form.querySelector('.forgot-password')?.addEventListener('click', () => setStatus('Password recovery is not part of this prototype.', false));

  form.addEventListener('submit', e => {
    e.preventDefault();
    const email = form.email.value.trim();
    const password = form.password.value;
    if (!email || !password) return setStatus('Enter your email address and password.', false);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setStatus('Enter a valid email address.', false);
    if (password.length < 4) return setStatus('Password must be at least 4 characters.', false);
    try { sessionStorage.setItem('gh_session_role', role); } catch { }
    setStatus('Signing in…', true);
    window.location.href = `portal.html?role=${encodeURIComponent(role)}`;
  });
})();
