import { login, register, getBackendUrl, setBackendUrl } from '../auth';

export function renderLoginPage(): void {
  const app = document.getElementById('app')!;
  let isRegisterMode = false;

  function render(): void {
    app.innerHTML = `
      <div class="auth-page">
        <div class="auth-card glass-strong">
          <div class="auth-title">
            <span class="auth-icon">📡</span>
            <span class="auth-app-name">MQTT Control Center</span>
          </div>
          <p class="auth-subtitle">${isRegisterMode ? 'Create your account to get started' : 'Sign in to your control panel'}</p>

          <form class="auth-form" id="auth-form">
            <div class="auth-field">
              <label for="auth-username">Username</label>
              <input
                type="text"
                id="auth-username"
                class="input-field"
                placeholder="Enter your username"
                autocomplete="username"
                required
              />
            </div>

            <div class="auth-field">
              <label for="auth-password">Password</label>
              <input
                type="password"
                id="auth-password"
                class="input-field"
                placeholder="Enter your password"
                autocomplete="${isRegisterMode ? 'new-password' : 'current-password'}"
                required
              />
            </div>

            ${isRegisterMode ? `
              <div class="auth-field">
                <label for="auth-confirm-password">Confirm Password</label>
                <input
                  type="password"
                  id="auth-confirm-password"
                  class="input-field"
                  placeholder="Confirm your password"
                  autocomplete="new-password"
                  required
                />
              </div>
            ` : ''}

            <div class="auth-error" id="auth-error"></div>

            <!-- Connection Settings -->
            <details style="margin: 10px 0; font-size: 0.8rem; color: var(--text-secondary); cursor: pointer; text-align: left;">
              <summary style="outline: none; color: var(--accent-secondary); margin-bottom: 5px;">🔧 Connection Settings</summary>
              <div class="auth-field" style="margin-top: 5px; margin-bottom: 0;">
                <label for="auth-backend-url" style="font-size: 0.7rem;">Backend API URL</label>
                <input
                  type="text"
                  id="auth-backend-url"
                  class="input-field"
                  value="${getBackendUrl()}"
                  placeholder="e.g. http://localhost:3000"
                  style="padding: 0.45rem 0.65rem; font-size: 0.8rem;"
                />
              </div>
            </details>

            <button type="submit" class="btn btn-primary auth-btn" id="auth-submit-btn" style="margin-top: 15px;">
              <span class="btn-text">${isRegisterMode ? 'Create Account' : 'Sign In'}</span>
            </button>
          </form>

          <p class="auth-toggle">
            ${isRegisterMode
              ? 'Already have an account? <a id="auth-toggle-link">Sign In</a>'
              : "Don't have an account? <a id=\"auth-toggle-link\">Register</a>"
            }
          </p>
        </div>
      </div>
    `;

    wireEvents();
  }

  function wireEvents(): void {
    const form = document.getElementById('auth-form') as HTMLFormElement;
    const toggleLink = document.getElementById('auth-toggle-link')!;

    toggleLink.addEventListener('click', (e) => {
      e.preventDefault();
      isRegisterMode = !isRegisterMode;
      render();
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const username = (document.getElementById('auth-username') as HTMLInputElement).value.trim();
      const password = (document.getElementById('auth-password') as HTMLInputElement).value;
      const errorEl = document.getElementById('auth-error')!;
      const submitBtn = document.getElementById('auth-submit-btn')!;

      // Validate
      if (!username || !password) {
        showError(errorEl, 'Please fill in all fields');
        return;
      }

      if (isRegisterMode) {
        const confirmPassword = (document.getElementById('auth-confirm-password') as HTMLInputElement).value;
        if (password !== confirmPassword) {
          showError(errorEl, 'Passwords do not match');
          return;
        }
        if (password.length < 3) {
          showError(errorEl, 'Password must be at least 3 characters');
          return;
        }
      }

      // Save connection settings
      const backendUrlInput = document.getElementById('auth-backend-url') as HTMLInputElement | null;
      if (backendUrlInput) {
        setBackendUrl(backendUrlInput.value);
      }

      // Loading state
      submitBtn.classList.add('loading');
      hideError(errorEl);

      try {
        if (isRegisterMode) {
          await register(username, password);
        } else {
          await login(username, password);
        }
        window.location.hash = '#/dashboard';
      } catch (err: any) {
        showError(errorEl, err.message || 'An error occurred');
        submitBtn.classList.remove('loading');
      }
    });
  }

  function showError(el: HTMLElement, message: string): void {
    el.textContent = message;
    el.classList.add('visible');
  }

  function hideError(el: HTMLElement): void {
    el.textContent = '';
    el.classList.remove('visible');
  }

  render();
}
