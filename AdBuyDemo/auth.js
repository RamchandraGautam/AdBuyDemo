/* ============================================================
   ADBUY AUTH – auth.js
   Handles: Onboarding, Login, OTP, Registration, Logout
   ============================================================ */

// ── State ────────────────────────────────────────────────────
let authState = {
  phone: '',
  isNewUser: false,
  otpTimerInterval: null,
  currentOnboardSlide: 0,
  role: 'buyer',
};

// ── Auth Init (called on load in auth.html) ───────────────────
document.addEventListener('DOMContentLoaded', () => {
  const isLoggedIn = sessionStorage.getItem('adbuy_logged_in');
  const role = sessionStorage.getItem('adbuy_role');
  const hasOnboarded = sessionStorage.getItem('adbuy_onboarded');

  if (isLoggedIn) {
    window.location.href = role === 'seller' ? 'seller.html' : 'index.html';
  } else if (hasOnboarded) {
    showAuth('login');
  } else {
    showAuth('onboarding');
  }
});

// ── Auth Screen Switcher ─────────────────────────────────────
function showAuth(screen) {
  document.querySelectorAll('.auth-screen').forEach(s => s.classList.add('hidden'));
  const target = document.getElementById('auth-' + screen);
  if (target) {
    target.classList.remove('hidden');
    // Animate in
    target.style.animation = 'none';
    target.offsetHeight; // reflow
    target.style.animation = '';
  }
}

// ── Onboarding ───────────────────────────────────────────────
let onboardSlide = 0;
const TOTAL_SLIDES = 3;

function goToSlide(index) {
  // Hide all slides
  document.querySelectorAll('.onboard-slide').forEach((s, i) => {
    s.classList.toggle('active-slide', i === index);
  });
  // Update dots
  document.querySelectorAll('.dot').forEach((d, i) => {
    d.classList.toggle('active-dot', i === index);
  });
  onboardSlide = index;

  // Update button text on last slide
  const nextBtn = document.getElementById('onboard-next-btn');
  const skipBtn = document.getElementById('onboard-skip-btn');
  if (onboardSlide === TOTAL_SLIDES - 1) {
    nextBtn.textContent = 'Get Started 🚀';
    skipBtn.style.display = 'none';
  } else {
    nextBtn.innerHTML = 'Next <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="vertical-align:middle"><path d="M5 12h14M12 5l7 7-7 7"/></svg>';
    skipBtn.style.display = '';
  }
}

function onboardNext() {
  if (onboardSlide < TOTAL_SLIDES - 1) {
    goToSlide(onboardSlide + 1);
  } else {
    sessionStorage.setItem('adbuy_onboarded', '1');
    showAuth('login');
  }
}

// Auto-advance
document.addEventListener('DOMContentLoaded', () => {
  if(document.getElementById('onboard-slides')) {
    goToSlide(0);
    let autoSlide = setInterval(() => {
      if (!document.getElementById('auth-onboarding').classList.contains('hidden')) {
        if (onboardSlide < TOTAL_SLIDES - 1) goToSlide(onboardSlide + 1);
        else clearInterval(autoSlide);
      } else {
        clearInterval(autoSlide);
      }
    }, 4000);
  }
});

// ── Login – Phone Input ──────────────────────────────────────
function handlePhoneInput(input) {
  input.value = input.value.replace(/\D/g, '');
  authState.phone = input.value;
  const btn = document.getElementById('send-otp-btn');
  const isValid = input.value.length === 10 && /^[6-9]/.test(input.value);
  btn.disabled = !isValid;
  const wrap = input.closest('.phone-input-wrap');
  wrap.style.borderColor = input.value.length > 0 ? (isValid ? '#0ea5e9' : '#ef4444') : '';
}

function sendOTP() {
  const btn = document.getElementById('send-otp-btn');
  btn.innerHTML = '<span class="btn-spinner">⏳</span> Sending OTP…';
  btn.disabled = true;

  setTimeout(() => {
    btn.innerHTML = 'Send OTP <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>';
    btn.disabled = false;
    const display = document.getElementById('otp-phone-display');
    if (display) {
      display.textContent = `+91 ${authState.phone.replace(/(\d{5})(\d{5})/, '$1 $2')}`;
    }
    showAuth('otp');
    clearOtpBoxes();
    startOtpTimer(30);
    setTimeout(() => document.getElementById('otp0')?.focus(), 100);
  }, 1200);
}

// ── OTP Logic ────────────────────────────────────────────────
function clearOtpBoxes() {
  for (let i = 0; i < 6; i++) {
    const box = document.getElementById('otp' + i);
    if (box) { box.value = ''; box.classList.remove('otp-filled', 'otp-error'); }
  }
  document.getElementById('verify-otp-btn').disabled = true;
}

function otpInput(input, index) {
  input.value = input.value.replace(/\D/g, '');
  if (input.value) {
    input.classList.add('otp-filled');
    input.classList.remove('otp-error');
    if (index < 5) document.getElementById('otp' + (index + 1))?.focus();
  } else {
    input.classList.remove('otp-filled');
  }
  checkOtpComplete();
}

function otpKeydown(event, index) {
  if (event.key === 'Backspace' && !document.getElementById('otp' + index).value && index > 0) {
    document.getElementById('otp' + (index - 1))?.focus();
  }
  if (event.key === 'ArrowLeft' && index > 0) document.getElementById('otp' + (index - 1))?.focus();
  if (event.key === 'ArrowRight' && index < 5) document.getElementById('otp' + (index + 1))?.focus();
}

function checkOtpComplete() {
  let otp = '';
  for (let i = 0; i < 6; i++) otp += document.getElementById('otp' + i)?.value || '';
  document.getElementById('verify-otp-btn').disabled = otp.length < 6;
  return otp;
}

function verifyOTP() {
  const otp = checkOtpComplete();
  if (otp.length < 6) return;
  const btn = document.getElementById('verify-otp-btn');
  btn.innerHTML = '⏳ Verifying…';
  btn.disabled = true;

  setTimeout(() => {
    btn.innerHTML = 'Verify OTP';
    const knownPhones = ['9876543210', '9999999999'];
    if (!knownPhones.includes(authState.phone)) {
      showAuth('register');
      document.getElementById('reg-name')?.focus();
    } else {
      completeLogin('Ramchandra Gautam', 'buyer');
    }
  }, 1200);
}

function startOtpTimer(seconds) {
  if (authState.otpTimerInterval) clearInterval(authState.otpTimerInterval);
  const timerEl = document.getElementById('otp-timer');
  const resendBtn = document.getElementById('otp-resend-btn');
  if (resendBtn) resendBtn.disabled = true;
  let remaining = seconds;
  if (timerEl) timerEl.textContent = `Resend in ${remaining}s`;

  authState.otpTimerInterval = setInterval(() => {
    remaining--;
    if (timerEl) timerEl.textContent = remaining > 0 ? `Resend in ${remaining}s` : '';
    if (remaining <= 0) {
      clearInterval(authState.otpTimerInterval);
      if (resendBtn) resendBtn.disabled = false;
    }
  }, 1000);
}

function resendOTP() {
  clearOtpBoxes();
  showToastAuth('OTP resent successfully!');
  startOtpTimer(30);
  document.getElementById('otp0')?.focus();
}

// ── Registration ─────────────────────────────────────────────
function updateRegisterAvatar() {
  const name = document.getElementById('reg-name')?.value || '';
  const avatar = document.getElementById('register-avatar');
  if (avatar) {
    if (name.trim()) {
      avatar.textContent = name.trim().split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
      avatar.style.fontSize = '1.3rem';
    } else {
      avatar.textContent = '👤';
      avatar.style.fontSize = '1.8rem';
    }
  }
}

function selectRole(role) {
  authState.role = role;
  document.getElementById('role-buyer')?.classList.toggle('selected-role', role === 'buyer');
  document.getElementById('role-seller')?.classList.toggle('selected-role', role === 'seller');
}

function completeRegistration() {
  const name = document.getElementById('reg-name')?.value.trim();
  if (!name) {
    document.getElementById('reg-name')?.classList.add('auth-input-error');
    document.getElementById('reg-name')?.focus();
    showToastAuth('Please enter your full name');
    return;
  }
  const btn = document.getElementById('register-btn');
  btn.innerHTML = '⏳ Creating account…';
  btn.disabled = true;

  setTimeout(() => {
    completeLogin(name, authState.role);
  }, 1500);
}

function completeLogin(userName, role) {
  sessionStorage.setItem('adbuy_logged_in', '1');
  sessionStorage.setItem('adbuy_user_name', userName);
  sessionStorage.setItem('adbuy_role', role);
  showSuccessOverlay(userName, role);
}

function loginAsGuest() {
  sessionStorage.setItem('adbuy_logged_in', '1');
  sessionStorage.setItem('adbuy_user_name', 'Guest');
  sessionStorage.setItem('adbuy_role', 'buyer');
  window.location.href = 'index.html';
}

function showSuccessOverlay(userName, role) {
  const existing = document.getElementById('auth-success-overlay');
  if (existing) existing.remove();

  const el = document.createElement('div');
  el.id = 'auth-success-overlay';
  el.className = 'auth-success-overlay';
  const roleMsg = role === 'seller' ? 'Your seller account is ready. Start listing your fashion!' : 'Welcome to AdBuy! Discover amazing fashion deals.';
  el.innerHTML = `
    <div class="success-emoji">🎉</div>
    <h2 class="success-title">Welcome, ${userName.split(' ')[0]}!</h2>
    <p class="success-subtitle">${roleMsg}</p>
  `;
  document.body.appendChild(el);

  setTimeout(() => el.classList.add('show'), 50);

  setTimeout(() => {
    window.location.href = role === 'seller' ? 'seller.html' : 'index.html';
  }, 2200);
}

function logoutUser() {
  if (!confirm('Are you sure you want to logout?')) return;
  sessionStorage.removeItem('adbuy_logged_in');
  sessionStorage.removeItem('adbuy_user_name');
  sessionStorage.removeItem('adbuy_role');
  window.location.href = 'auth.html';
}

let authToastTimer = null;
function showToastAuth(message) {
  let toast = document.getElementById('auth-toast-el');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'auth-toast-el';
    toast.className = 'auth-toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  if (authToastTimer) clearTimeout(authToastTimer);
  authToastTimer = setTimeout(() => toast.classList.remove('show'), 2500);
}

console.log('%cAdBuy Auth Module Loaded ✓', 'color:#7c3aed;font-size:1rem;font-weight:bold');
