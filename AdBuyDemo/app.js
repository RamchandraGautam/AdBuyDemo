/* ============================================================
   ADBUY DEMO – JavaScript
   Navigation, interactions, animations
   ============================================================ */

// ── State ──────────────────────────────────────────────────
let currentPage = 'home';
let prevPage = null;
let cartCount = 3;
let toastTimer = null;

// ── Splash Screen & Auth Check ─────────────────────────────
window._splashComplete = function() {
  const isLoggedIn = sessionStorage.getItem('adbuy_logged_in');
  
  if (!isLoggedIn) {
    window.location.href = 'auth.html';
  } else {
    document.getElementById('app').classList.remove('hidden');
    
    // Set Profile Name globally if available
    const userName = sessionStorage.getItem('adbuy_user_name');
    if (userName) {
      const avatar = document.querySelector('.nav-avatar');
      const profileName = document.querySelector('.profile-name');
      const profileAvatar = document.querySelector('.profile-avatar');
      const initials = userName.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
      
      if (avatar) avatar.textContent = initials || 'G';
      if (profileName) profileName.textContent = userName;
      if (profileAvatar) profileAvatar.textContent = initials;
    }
    
    navigate('home');
  }
};

window.addEventListener('DOMContentLoaded', () => {
  const splash = document.getElementById('splash-screen');
  setTimeout(() => {
    splash.style.display = 'none';
    window._splashComplete();
  }, 2900);
});

// ── Navigation ─────────────────────────────────────────────
function navigate(pageId) {
  // Hide all pages
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));

  // Show target page
  const targetPage = document.getElementById('page-' + pageId);
  if (targetPage) {
    prevPage = currentPage;
    currentPage = pageId;
    targetPage.classList.add('active');
    // Scroll to top of pages container
    document.querySelector('.pages-container').scrollTop = 0;
  }

  // Update bottom nav
  updateBottomNav(pageId);

  // Show/hide nav search on certain pages
  const navSearch = document.getElementById('nav-search');
  const hideSearch = ['feed', 'productDetail', 'cart', 'checkout', 'sellerDetail', 'orders'];
  navSearch.style.display = hideSearch.includes(pageId) ? 'none' : '';
}

function goBack() {
  if (prevPage) {
    navigate(prevPage);
  } else {
    navigate('home');
  }
}

function updateBottomNav(pageId) {
  // Remove active from all
  document.querySelectorAll('.bottom-nav-btn').forEach(btn => btn.classList.remove('active-nav'));

  // Map pages to nav buttons
  const navMap = {
    'home': 'bnav-home',
    'feed': 'bnav-feed',
    'shop': 'bnav-shop',
    'sellerDash': 'bnav-sellerDash',
    'profile': 'bnav-profile',
    'orders': 'bnav-profile',
  };

  const activeId = navMap[pageId];
  if (activeId) {
    const btn = document.getElementById(activeId);
    if (btn) btn.classList.add('active-nav');
  }
}

// ── Cart ────────────────────────────────────────────────────
function addToCart() {
  cartCount++;
  const badge = document.getElementById('cart-count');
  badge.textContent = cartCount;

  // Animate badge
  badge.style.transform = 'scale(1.5)';
  setTimeout(() => { badge.style.transform = 'scale(1)'; }, 200);

  showToast('Added to cart! 🛍️');
}

function removeCartItem(btn) {
  const item = btn.closest('.cart-item');
  if (item) {
    item.style.transition = 'all .3s';
    item.style.opacity = '0';
    item.style.transform = 'translateX(30px)';
    setTimeout(() => {
      item.remove();
      cartCount = Math.max(0, cartCount - 1);
      const badge = document.getElementById('cart-count');
      if (badge) badge.textContent = cartCount;
      document.querySelector('.cart-item-count').textContent = `${document.querySelectorAll('.cart-item').length} items`;
    }, 300);
  }
}

function changeQty(btn, delta) {
  const qtyEl = btn.parentElement.querySelector('.qty-val');
  let val = parseInt(qtyEl.textContent) + delta;
  if (val < 1) val = 1;
  if (val > 10) val = 10;
  qtyEl.textContent = val;
}

function applyCoupon() {
  const input = document.getElementById('coupon-input');
  if (input.value.trim().toUpperCase() === 'ADBUY10') {
    showToast('Coupon ADBUY10 applied! ₹100 off 🎉');
    input.style.borderColor = 'var(--success)';
  } else if (input.value.trim()) {
    showToast('Invalid coupon code ❌');
    input.style.borderColor = 'var(--danger)';
    setTimeout(() => { input.style.borderColor = ''; }, 1500);
  } else {
    showToast('Enter a coupon code first');
  }
}

// ── Checkout ────────────────────────────────────────────────
function placeOrder() {
  const overlay = document.getElementById('order-success-modal');
  overlay.classList.add('show');
  // Update cart count
  cartCount = 0;
  const badge = document.getElementById('cart-count');
  if (badge) badge.textContent = '0';
}

function closeModal() {
  document.getElementById('order-success-modal').classList.remove('show');
}

// ── Wishlist ─────────────────────────────────────────────────
function toggleWishlist(btn) {
  btn.classList.toggle('wishlisted');
  if (btn.classList.contains('wishlisted')) {
    showToast('Added to wishlist ❤️');
  } else {
    showToast('Removed from wishlist');
  }
}

// ── Seller Actions ──────────────────────────────────────────
function toggleFollow(btn) {
  if (btn.textContent === 'Follow') {
    btn.textContent = 'Following ✓';
    btn.style.background = 'var(--success)';
    btn.style.borderColor = 'var(--success)';
    btn.style.color = 'white';
    showToast('Now following @StyleByPriya 🎉');
  } else {
    btn.textContent = 'Follow';
    btn.style.background = '';
    btn.style.borderColor = '';
    btn.style.color = '';
    showToast('Unfollowed');
  }
}

// ── Product Detail ──────────────────────────────────────────
function changeDetailImg(src) {
  const mainImg = document.getElementById('detail-main-img');
  if (mainImg) {
    mainImg.style.opacity = '0';
    mainImg.style.transform = 'scale(0.95)';
    setTimeout(() => {
      mainImg.src = src;
      mainImg.style.transition = 'all .25s';
      mainImg.style.opacity = '1';
      mainImg.style.transform = 'scale(1)';
    }, 150);
  }
  // Update active thumb
  document.querySelectorAll('.detail-thumb').forEach(t => {
    t.classList.toggle('active-thumb', t.src === src);
  });
}

// ── Video Feed ──────────────────────────────────────────────
function openVideoFeed(index) {
  navigate('feed');
  showToast('Tap product strip to shop 🛍️');
}

// ── Category Filter ─────────────────────────────────────────
function filterCategory(btn, category) {
  document.querySelectorAll('.cat-pill').forEach(p => p.classList.remove('active'));
  btn.classList.add('active');
  showToast(`Showing: ${category === 'all' ? 'All Categories' : btn.textContent}`);
}

// ── Size Selector ───────────────────────────────────────────
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('size-btn')) {
    document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active-size'));
    e.target.classList.add('active-size');
  }
  if (e.target.classList.contains('color-btn')) {
    document.querySelectorAll('.color-btn').forEach(b => b.classList.remove('active-color'));
    e.target.classList.add('active-color');
  }
  if (e.target.classList.contains('filter-btn')) {
    e.target.closest('.filter-row, .orders-filter-row').querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active-filter'));
    e.target.classList.add('active-filter');
  }
  if (e.target.classList.contains('seller-tab')) {
    document.querySelectorAll('.seller-tab').forEach(t => t.classList.remove('active-seller-tab'));
    e.target.classList.add('active-seller-tab');
  }
  if (e.target.classList.contains('payment-option') || e.target.closest('.payment-option')) {
    document.querySelectorAll('.payment-option').forEach(p => p.classList.remove('selected-payment'));
    const opt = e.target.closest('.payment-option') || e.target;
    opt.classList.add('selected-payment');
    const radio = opt.querySelector('input[type="radio"]');
    if (radio) radio.checked = true;
  }
});

// ── Toast ────────────────────────────────────────────────────
function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 2400);
}

// ── Close Modal on backdrop click ────────────────────────────
document.getElementById('order-success-modal').addEventListener('click', function(e) {
  if (e.target === this) closeModal();
});

// ── Search Input focus animation ─────────────────────────────
const searchInput = document.getElementById('search-input');
if (searchInput) {
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && searchInput.value.trim()) {
      showToast(`Searching: "${searchInput.value}" 🔍`);
      navigate('shop');
    }
  });
}

// ── Keyboard shortcut: Escape closes modal ───────────────────
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
});

// ── Logout ───────────────────────────────────────────────────
function logoutUser() {
  if (confirm('Are you sure you want to logout?')) {
    sessionStorage.removeItem('adbuy_logged_in');
    sessionStorage.removeItem('adbuy_user_name');
    sessionStorage.removeItem('adbuy_role');
    window.location.href = 'auth.html';
  }
}

console.log('%cAdBuy Demo Loaded ✓', 'color:#0ea5e9;font-size:1.2rem;font-weight:bold');
console.log('%cVersion: 1.0.0-demo | © 2026 AdBuy', 'color:#64748b;font-size:.85rem');
