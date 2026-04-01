// ====================================
// Birthday Planner - App Core JS
// ====================================

// Toast notification system
function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const icons = {
        success: '✅',
        error: '❌',
        info: 'ℹ️'
    };

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
    <span>${icons[type] || 'ℹ️'}</span>
    <span>${message}</span>
    <button class="toast-close" onclick="this.parentElement.remove()">×</button>
  `;

    container.appendChild(toast);

    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (toast.parentElement) {
            toast.remove();
        }
    }, 5000);
}

// Navigation toggle (mobile)
document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.getElementById('navToggle');
    const menu = document.getElementById('navMenu');

    if (toggle && menu) {
        toggle.addEventListener('click', () => {
            menu.classList.toggle('open');
            toggle.textContent = menu.classList.contains('open') ? '✕' : '☰';
        });
    }

    // Update nav based on auth state
    updateNavAuth();
});

// Update navigation based on authentication
function updateNavAuth() {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    const authLinks = document.getElementById('navAuthLinks');
    const dashLink = document.getElementById('navDashLink');
    const userArea = document.getElementById('navUserArea');
    const usernameEl = document.getElementById('navUsername');

    if (token && user.username) {
        if (authLinks) authLinks.style.display = 'none';
        if (dashLink) dashLink.style.display = '';
        if (userArea) userArea.style.display = '';
        if (usernameEl) usernameEl.textContent = user.username;
    } else {
        if (authLinks) authLinks.style.display = '';
        if (dashLink) dashLink.style.display = 'none';
        if (userArea) userArea.style.display = 'none';
    }
}

// Logout handler
document.addEventListener('click', (e) => {
    if (e.target.id === 'navUsername' || e.target.closest('#navUsername')) {
        const currentPage = window.location.pathname;
        // Only trigger logout on non-dashboard pages
        if (currentPage !== '/dashboard') {
            e.preventDefault();
            if (confirm('Do you want to log out?')) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.location.href = '/login';
            }
        }
    }
});

// API helper
async function apiRequest(url, options = {}) {
    const token = localStorage.getItem('token');

    const defaultHeaders = {
        'Content-Type': 'application/json'
    };

    if (token) {
        defaultHeaders['Authorization'] = `Bearer ${token}`;
    }

    const config = {
        ...options,
        headers: {
            ...defaultHeaders,
            ...(options.headers || {})
        }
    };

    try {
        const response = await fetch(url, config);
        const data = await response.json();

        if (response.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
            return null;
        }

        return data;
    } catch (error) {
        console.error('API Error:', error);
        showToast('Network error. Please check your connection.', 'error');
        return null;
    }
}

// Format currency
function formatCurrency(amount) {
    return '₹' + (amount || 0).toLocaleString('en-IN');
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    });
}

// Smoothly scroll to element
function scrollToElement(selector) {
    const el = document.querySelector(selector);
    if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

// ----------------------------------------------------
// UI INTERACTION & ANIMATION LOGIC
// ----------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
    // 1. Scroll Reveal Observer
    const scrollObserverOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
    };

    const scrollObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Read the requested animation from data-anim, fallback to fadeInUp
                const animClass = entry.target.getAttribute('data-anim') || 'animate__fadeInUp';
                entry.target.classList.add('animate__animated', animClass);
                entry.target.style.opacity = 1;
                observer.unobserve(entry.target);
            }
        });
    }, scrollObserverOptions);

    // Grab all elements we want to reveal on scroll
    document.querySelectorAll('.scroll-reveal').forEach(el => {
        el.style.opacity = 0; // Hide initially
        scrollObserver.observe(el);
    });

    // 2. Magnetic Glow Effect on Premium Cards
    const cards = document.querySelectorAll('.card');
    cards.forEach(card => {
        card.addEventListener('mousemove', e => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            // Set CSS variables for the pseudo-element glow
            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);
        });
    });
});
