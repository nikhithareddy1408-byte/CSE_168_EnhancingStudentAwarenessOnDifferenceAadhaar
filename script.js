document.addEventListener('DOMContentLoaded', () => {

    const queryForm = document.getElementById('queryForm');
    const studentNameInput = document.getElementById('studentName');
    const studentQueryInput = document.getElementById('studentQuery');
    const queriesList = document.getElementById('queriesList');
    const clearDataBtn = document.getElementById('clearDataBtn');
    const menuBtn = document.querySelector('.menu-btn');
    const mobileMenu = document.getElementById('mobileMenu');
    const closeMenuBtn = document.getElementById('closeMenuBtn');
    const backToTopBtn = document.getElementById('backToTopBtn');

    const API_URL = window.location.protocol === 'file:'
        ? 'http://localhost:3001/api/queries'
        : '/api/queries';

    loadQueries();

    // Navbar scroll effect
    const navbar = document.querySelector('.navbar');
    const updateNavbar = () => {
        if (!navbar) return;
        const scrolled = window.scrollY > 12;
        navbar.classList.toggle('scrolled', scrolled);
    };
    updateNavbar();
    window.addEventListener('scroll', updateNavbar, { passive: true });

    // Mobile menu
    const setMenuOpen = (open) => {
        if (!menuBtn || !mobileMenu) return;
        mobileMenu.classList.toggle('open', open);
        mobileMenu.setAttribute('aria-hidden', open ? 'false' : 'true');
        menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };

    if (menuBtn && mobileMenu) {
        menuBtn.addEventListener('click', () => setMenuOpen(!mobileMenu.classList.contains('open')));
    }
    if (closeMenuBtn) closeMenuBtn.addEventListener('click', () => setMenuOpen(false));
    if (mobileMenu) {
        mobileMenu.addEventListener('click', (e) => {
            const target = e.target;
            if (target && target.tagName === 'A') setMenuOpen(false);
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') setMenuOpen(false);
        });
    }

    // Back to top
    const updateBackToTop = () => {
        if (!backToTopBtn) return;
        backToTopBtn.classList.toggle('visible', window.scrollY > 500);
    };
    updateBackToTop();
    window.addEventListener('scroll', updateBackToTop, { passive: true });
    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // FAQ accordion
    document.querySelectorAll('.accordion-header').forEach((btn) => {
        btn.addEventListener('click', () => {
            const item = btn.closest('.accordion-item');
            if (!item) return;
            item.classList.toggle('active');
        });
    });

    // Submit Query
    queryForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const name = studentNameInput.value.trim();
        const query = studentQueryInput.value.trim();

        if (!name || !query) {
            alert("Please fill all fields");
            return;
        }

        try {
            const response = await fetch(API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ name, query })
            });

            if (response.ok) {
                queryForm.reset();
                loadQueries();
            } else {
                const msg = await safeReadError(response);
                alert(msg || "Failed to submit query");
            }

        } catch (error) {
            console.error(error);
            alert(getConnectionHint());
        }
    });

    // Load Queries
    async function loadQueries() {

        try {
            queriesList.innerHTML = '<p class="empty-state">Loading…</p>';
            const response = await fetch(API_URL);
            if (!response.ok) {
                const msg = await safeReadError(response);
                queriesList.innerHTML = `<p style="color:#FF5A71">${escapeHtml(msg || 'Failed to load queries')}</p>`;
                return;
            }
            const queries = await response.json();

            queriesList.innerHTML = "";

            if (queries.length === 0) {
                queriesList.innerHTML = '<p class="empty-state">No queries yet. Be the first to ask!</p>';
                return;
            }

            queries.forEach(q => {

                const div = document.createElement("div");
                div.classList.add("query-item");

                div.innerHTML = `
                    <h4>${escapeHtml(q.name)}</h4>
                    <p>${escapeHtml(q.query)}</p>
                `;

                queriesList.appendChild(div);

            });

        } catch (error) {
            queriesList.innerHTML = `<p style="color:#FF5A71">${escapeHtml(getConnectionHint())}</p>`;
        }
    }

    // Clear Database
    clearDataBtn.addEventListener("click", async () => {

        if (!confirm("Delete all queries?")) return;

        try {
            const res = await fetch(API_URL, { method: "DELETE" });
            if (!res.ok) {
                const msg = await safeReadError(res);
                alert(msg || 'Failed to clear queries');
                return;
            }
        } catch (e) {
            alert(getConnectionHint());
            return;
        }

        loadQueries();

    });

    function getConnectionHint() {
        if (window.location.protocol === 'file:') {
            return 'Backend not reachable. Start the server with: npm start, then open http://localhost:3001 (recommended).';
        }
        return 'Server connection error. Start the server with: npm start';
    }

    function escapeHtml(value) {
        return String(value ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    async function safeReadError(response) {
        try {
            const data = await response.json();
            if (data && typeof data.error === 'string') return data.error;
            if (data && typeof data.message === 'string') return data.message;
            return '';
        } catch {
            return '';
        }
    }

});