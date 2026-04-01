// ====================================
// Birthday Planner - Auth JS
// ====================================

// If user is already logged in, redirect
(function checkAuthRedirect() {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const path = window.location.pathname;

    if (token && user.id) {
        if (!user.isVerified) {
            if (path !== '/verify-otp') {
                window.location.href = '/verify-otp';
            }
        } else if (path === '/login' || path === '/register' || path === '/verify-otp') {
            window.location.href = '/dashboard';
        }
    }
})();
