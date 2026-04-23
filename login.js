document.addEventListener('DOMContentLoaded', () => {
    const tabLogin = document.getElementById('tabLogin');
    const tabRegister = document.getElementById('tabRegister');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const forgotForm = document.getElementById('forgotForm');
    const linkForgot = document.getElementById('linkForgot');
    const linkBackLogin = document.getElementById('linkBackLogin');
    const msgBox = document.getElementById('msgBox');

    const API_URL = window.location.protocol === 'file:'
        ? 'http://localhost:3001/api/auth'
        : '/api/auth';

    function showMsg(msg, isError) {
        msgBox.textContent = msg;
        msgBox.className = 'msg-box ' + (isError ? 'msg-error' : 'msg-success');
    }

    function clearMsg() {
        msgBox.className = 'msg-box';
        msgBox.textContent = '';
    }

    function switchTab(sectionToShow, activeTabBtn) {
        clearMsg();
        [loginForm, registerForm, forgotForm].forEach(f => f.classList.remove('active'));
        sectionToShow.classList.add('active');

        if (activeTabBtn) {
            [tabLogin, tabRegister].forEach(b => b.classList.remove('active'));
            activeTabBtn.classList.add('active');
        } else {
            [tabLogin, tabRegister].forEach(b => b.classList.remove('active'));
        }
    }

    tabLogin.addEventListener('click', () => switchTab(loginForm, tabLogin));
    tabRegister.addEventListener('click', () => switchTab(registerForm, tabRegister));
    linkForgot.addEventListener('click', () => switchTab(forgotForm, null));
    linkBackLogin.addEventListener('click', () => switchTab(loginForm, tabLogin));

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('loginUser').value.trim();
        const password = document.getElementById('loginPass').value.trim();
        await handleAuth('/login', { username, password }, true);
    });

    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('regUser').value.trim();
        const password = document.getElementById('regPass').value.trim();
        await handleAuth('/register', { username, password }, false);
    });

    forgotForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('forgotUser').value.trim();
        await handleAuth('/forgot', { username }, false);
    });

    async function handleAuth(endpoint, data, redirectOnSuccess) {
        try {
            const res = await fetch(API_URL + endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            const json = await res.json();

            if (res.ok) {
                showMsg(json.message, false);
                if (redirectOnSuccess) {
                    setTimeout(() => window.location.href = 'index.html', 1500);
                } else {
                    document.querySelector('.form-section.active').reset();
                }
            } else {
                showMsg(json.error || 'Request failed', true);
            }
        } catch (e) {
            showMsg('Connection error. Is the server running?', true);
        }
    }
});
