const authForm = document.getElementById('authForm');
const formTitle = document.getElementById('formTitle');
const formSubtitle = document.getElementById('formSubtitle');
const submitBtn = document.getElementById('submitBtn');
const toggleText = document.getElementById('toggleText');

let isLogin = true;

// Use Event Delegation for the toggle span
toggleText.addEventListener('click', (e) => {
    if (e.target && e.target.id === 'authToggle') {
        toggleAuth();
    }
});

function toggleAuth() {
    isLogin = !isLogin;
    formTitle.innerText = isLogin ? 'Welcome Back' : 'Create Account';
    formSubtitle.innerText = isLogin ? 'Please enter your details to continue' : 'Join our community of learners today';
    submitBtn.innerText = isLogin ? 'Login' : 'Sign Up';

    toggleText.innerHTML = isLogin ?
        "Don't have an account? <span id='authToggle'>Sign Up</span>" :
        "Already have an account? <span id='authToggle'>Login</span>";
}

authForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    const endpoint = isLogin ? '/api/login' : '/api/register';

    try {
        const res = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        const data = await res.json();

        if (res.ok) {
            if (isLogin) {
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));
                showToast('Login successful! Redirecting...');
                setTimeout(() => window.location.href = 'dashboard.html', 1000);
            } else {
                showToast('Registration successful! Please login.');
                toggleAuth(); // Switch to login view
            }
        } else {
            showToast(data.error || 'Something went wrong');
        }
    } catch (err) {
        showToast('Server error');
    }
});

function showToast(msg) {
    const toast = document.getElementById('toast');
    toast.innerText = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
}

// Redirect if already logged in
if (localStorage.getItem('token')) {
    window.location.href = 'dashboard.html';
}

// Password show/hide
const togglePasswordBtn = document.getElementById('togglePassword');
if (togglePasswordBtn) {
    togglePasswordBtn.addEventListener('click', () => {
        const pwd = document.getElementById('password');
        if (pwd.type === 'password') {
            pwd.type = 'text';
            togglePasswordBtn.innerText = '🙈';
        } else {
            pwd.type = 'password';
            togglePasswordBtn.innerText = '👁️';
        }
    });
}

// Social login placeholders
const googleBtn = document.getElementById('googleLogin');
const githubBtn = document.getElementById('githubLogin');
if (googleBtn) googleBtn.addEventListener('click', () => {
    showToast('Redirecting to Google...');
    // placeholder - integrate OAuth on server
    setTimeout(() => window.location.href = '/auth/google', 600);
});
if (githubBtn) githubBtn.addEventListener('click', () => {
    showToast('Redirecting to GitHub...');
    setTimeout(() => window.location.href = '/auth/github', 600);
});

// Dark mode toggle
const darkToggle = document.getElementById('darkToggle');
function applyTheme(theme) {
    if (theme === 'dark') {
        document.body.classList.add('dark');
        darkToggle.innerText = '☀️';
    } else {
        document.body.classList.remove('dark');
        darkToggle.innerText = '🌙';
    }
}
const savedTheme = localStorage.getItem('theme') || 'dark';
applyTheme(savedTheme);
if (darkToggle) darkToggle.addEventListener('click', () => {
    const next = document.body.classList.contains('dark') ? 'light' : 'dark';
    localStorage.setItem('theme', next);
    applyTheme(next);
});

// Loading overlay helpers
function showLoading() {
    const el = document.getElementById('loadingOverlay');
    if (el) el.classList.remove('hidden');
}
function hideLoading() {
    const el = document.getElementById('loadingOverlay');
    if (el) el.classList.add('hidden');
}

// tsParticles init (simple, interactive neon dots)
if (window.tsParticles) {
    tsParticles.load('tsparticles', {
        fpsLimit: 60,
        particles: {
            number: { value: 60, density: { enable: true, area: 800 } },
            color: { value: ['#6C63FF', '#8B5CF6', '#00E5FF'] },
            shape: { type: 'circle' },
            opacity: { value: 0.7 },
            size: { value: { min: 1, max: 4 } },
            move: { enable: true, speed: 1.5, direction: 'none', outMode: 'out' }
        },
        interactivity: {
            detectsOn: 'canvas',
            events: { onHover: { enable: true, mode: 'repulse' }, onClick: { enable: true, mode: 'push' } },
            modes: { repulse: { distance: 100 }, push: { quantity: 4 } }
        },
        detectRetina: true
    });
}

// Small micro animation: focus icons color change is handled by CSS; keep JS minimal
