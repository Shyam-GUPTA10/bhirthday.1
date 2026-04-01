/**
 * Quick Nav — 3-dot floating menu
 * Injected on every page by including this script.
 * Redesigned for a formal, animated, premium feel.
 */
(function () {
    'use strict';

    // Elegant monochrome SVG icons for a formal look
    const ICONS = {
        home: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>',
        decorations: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
        booking: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
        dashboard: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>',
        game: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><line x1="15" y1="13" x2="15.01" y2="13"/><line x1="18" y1="11" x2="18.01" y2="11"/><path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z"/></svg>',
        admin: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>'
    };

    const LINKS = [
        { href: '/', label: 'Home', svg: ICONS.home, color: '#b4a0ff' },
        { href: '/decorations', label: 'Decorations', svg: ICONS.decorations, color: '#fba7ca' },
        { href: '/booking', label: 'Book Now', svg: ICONS.booking, color: '#eadd79' },
        { href: '/dashboard', label: 'Dashboard', svg: ICONS.dashboard, color: '#8be5f2' },
        { href: '/game', label: 'Play Games', svg: ICONS.game, color: '#fdbd83' },
        { href: '/admin', label: 'Admin Panel', svg: ICONS.admin, color: '#ff4757', adminOnly: true },
    ];


    function createMenu() {
        const path = window.location.pathname.replace(/\/$/, '') || '/';

        /* ── Button ── */
        const btn = document.createElement('button');
        btn.id = 'quickNavBtn';
        btn.setAttribute('aria-label', 'Quick navigation');
        btn.setAttribute('title', 'Quick Navigation');
        for (let i = 0; i < 3; i++) {
            const dot = document.createElement('span');
            dot.className = 'dot';
            btn.appendChild(dot);
        }

        /* ── Menu panel ── */
        const menu = document.createElement('nav');
        menu.id = 'quickNavMenu';
        menu.setAttribute('role', 'navigation');
        menu.setAttribute('aria-label', 'Quick navigation menu');

        const label = document.createElement('span');
        label.className = 'qnav-label';
        label.textContent = 'Menu';
        menu.appendChild(label);

        const user = JSON.parse(localStorage.getItem('user') || '{}');
        const isAdmin = user.email === 'vu1f2425010@pvppcoe.ac.in' || user.role === 'admin';

        LINKS.forEach((lk, i) => {
            // Check if link is admin only and user is NOT admin
            if (lk.adminOnly && !isAdmin) return;

            const a = document.createElement('a');
            a.href = lk.href;
            a.style.setProperty('--hover-color', lk.color);

            // Active state detection
            const isActive =
                lk.href === '/'
                    ? path === '' || path === '/'
                    : path === lk.href || path.startsWith(lk.href + '/');
            if (isActive) a.classList.add('qnav-active');

            const iconContainer = document.createElement('span');
            iconContainer.className = 'qnav-icon';
            iconContainer.innerHTML = lk.svg;

            // Apply slight tint to active icon container
            if (isActive) {
                iconContainer.style.color = lk.color;
            } else {
                iconContainer.style.color = '#a0a5b8';
            }

            const textEl = document.createElement('span');
            textEl.textContent = lk.label;

            const aContent = document.createElement('div');
            aContent.className = 'qnav-inner';

            if (isActive) {
                const badge = document.createElement('span');
                badge.className = 'qnav-badge';
                badge.textContent = 'Active';
                aContent.append(iconContainer, textEl, badge);
            } else {
                aContent.append(iconContainer, textEl);
            }

            a.appendChild(aContent);

            // Stagger animation index
            a.style.setProperty('--anim-order', i);

            menu.appendChild(a);

            // Divider before Play Games
            if (i === 3) {
                const div = document.createElement('div');
                div.className = 'qnav-divider';
                menu.appendChild(div);
            }
        });

        document.body.appendChild(btn);
        document.body.appendChild(menu);

        /* ── Toggle logic ── */
        let isOpen = false;
        function open() {
            isOpen = true;
            btn.classList.add('open');
            menu.classList.add('visible');
            btn.setAttribute('aria-expanded', 'true');
        }
        function close() {
            isOpen = false;
            btn.classList.remove('open');
            menu.classList.remove('visible');
            btn.setAttribute('aria-expanded', 'false');
        }

        btn.addEventListener('click', e => {
            e.stopPropagation();
            isOpen ? close() : open();
        });

        // Click outside closes
        document.addEventListener('click', e => {
            if (isOpen && !menu.contains(e.target) && e.target !== btn) close();
        });

        // Esc closes
        document.addEventListener('keydown', e => {
            if (e.key === 'Escape' && isOpen) close();
        });

        // Close when a link is clicked (same-page scenario)
        menu.querySelectorAll('a').forEach(a => a.addEventListener('click', close));

        /* ── Scroll visibility ── */
        window.addEventListener('scroll', () => {
            btn.style.opacity = window.scrollY > 150 ? '0.6' : '1';
        });

        /* ── Tooltip ── */
        let tooltipTimer;
        btn.addEventListener('mouseenter', () => {
            tooltipTimer = setTimeout(() => {
                btn.setAttribute('data-tip', 'Menu');
            }, 600);
        });
        btn.addEventListener('mouseleave', () => {
            clearTimeout(tooltipTimer);
            btn.removeAttribute('data-tip');
        });
    }

    /* ── Inject styles ─── */
    function injectStyles() {
        if (document.getElementById('qnav-styles')) return;
        const s = document.createElement('style');
        s.id = 'qnav-styles';
        s.textContent = `
#quickNavBtn { position: fixed; top: 86px; left: 18px; z-index: 2000; width: 48px; height: 48px; border-radius: 50%; background: rgba(20, 16, 40, 0.4); border: 1px solid rgba(255, 255, 255, 0.1); backdrop-filter: blur(12px); cursor: pointer; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1); box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2); }
#quickNavBtn:hover { background: rgba(255, 255, 255, 0.08); transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3); border-color: rgba(255,255,255,0.25); }
#quickNavBtn .dot { width: 4px; height: 4px; border-radius: 50%; background: #e2e8f0; transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1); }
#quickNavBtn.open { background: rgba(255, 255, 255, 0.1); border-color: rgba(255,255,255,0.3); }
#quickNavBtn.open .dot:nth-child(1) { transform: translateY(8px) rotate(45deg); width: 20px; height: 2px; }
#quickNavBtn.open .dot:nth-child(2) { opacity: 0; transform: scaleX(0); }
#quickNavBtn.open .dot:nth-child(3) { transform: translateY(-8px) rotate(-45deg); width: 20px; height: 2px; }

#quickNavMenu { position: fixed; top: 140px; left: 18px; z-index: 1999; background: rgba(12, 10, 24, 0.85); border: 1px solid rgba(255, 255, 255, 0.06); border-radius: 16px; padding: 24px 20px; backdrop-filter: blur(24px) saturate(180%); box-shadow: 0 30px 60px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255,255,255,0.08); min-width: 260px; pointer-events: none; opacity: 0; transform: translateY(-10px) scale(0.96); transition: opacity 0.4s ease, transform 0.4s cubic-bezier(0.16, 1, 0.3, 1); max-height: calc(100vh - 160px); overflow-y: auto; }
#quickNavMenu.visible { pointer-events: auto; opacity: 1; transform: translateY(0) scale(1); }
#quickNavMenu::-webkit-scrollbar { width: 4px; }
#quickNavMenu::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 4px; }


#quickNavMenu .qnav-label { font-size: 0.75rem; font-weight: 600; color: rgba(255, 255, 255, 0.4); letter-spacing: 0.15em; text-transform: uppercase; padding: 0 12px 14px; display: block; border-bottom: 1px solid rgba(255, 255, 255, 0.04); margin-bottom: 14px; }

#quickNavMenu a { display: block; text-decoration: none; position: relative; margin-bottom: 6px; }
#quickNavMenu a::before { content: ''; position: absolute; inset: 0; border-radius: 12px; background: rgba(255,255,255,0.04); opacity: 0; transition: opacity 0.3s ease; }
#quickNavMenu a:hover::before { opacity: 1; }

#quickNavMenu .qnav-inner { display: flex; align-items: center; gap: 14px; padding: 12px 14px; border-radius: 12px; font-family: 'Inter', sans-serif; font-size: 0.95rem; font-weight: 500; color: #cbd5e1; transition: all 0.3s ease; position: relative; z-index: 1; pointer-events: none; }
#quickNavMenu a:hover .qnav-inner { color: #fff; transform: translateX(4px); }

#quickNavMenu .qnav-icon { display: flex; align-items: center; justify-content: center; width: 28px; height: 28px; transition: all 0.3s ease; }
#quickNavMenu a:hover .qnav-icon { transform: scale(1.1) rotate(-5deg); color: var(--hover-color) !important; }

#quickNavMenu a.qnav-active .qnav-inner { background: rgba(255, 255, 255, 0.05); color: #fff; box-shadow: inset 0 0 0 1px rgba(255,255,255,0.05); }
#quickNavMenu a.qnav-active .qnav-icon { filter: drop-shadow(0 0 8px currentColor); }
#quickNavMenu a.qnav-active::before { display: none; }

#quickNavMenu .qnav-badge { margin-left: auto; font-size: 0.65rem; background: rgba(255,255,255,0.1); color: #fff; padding: 4px 10px; border-radius: 20px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; }

#quickNavMenu .qnav-divider { height: 1px; background: linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent); margin: 16px 0; }

/* Staggered Animation for Menu Items */
#quickNavMenu a { opacity: 0; transform: translateY(10px); transition: opacity 0.0s, transform 0.0s; }
#quickNavMenu.visible a { animation: qnavItemSlideIn 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; animation-delay: calc(0.08s * var(--anim-order)); }

@keyframes qnavItemSlideIn {
    0% { opacity: 0; transform: translateY(15px); }
    100% { opacity: 1; transform: translateY(0); }
}
        `;
        document.head.appendChild(s);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => { injectStyles(); createMenu(); });
    } else {
        injectStyles();
        createMenu();
    }
})();
