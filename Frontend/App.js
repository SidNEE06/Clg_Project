/* ═══════════════════════════════════════════════════
   FrameHire — App.js  (React 18, loaded via Babel CDN)
   Auth tabs rendered inside the modal on Mainpage.
   Backend API calls unchanged.
   ═══════════════════════════════════════════════════ */

const { useState, useEffect } = React;

function AuthTabs() {
    const [tab, setTab] = useState('login');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [message, setMessage] = useState('');
    const [msgType, setMsgType] = useState(''); // 'success' | 'error'
    const [loading, setLoading] = useState(false);

    const backend = 'http://127.0.0.1:8000';

    // Listen for external tab-switch events from vanilla JS buttons
    useEffect(() => {
        function onAuthOpen(e) {
            const requested = e.detail; // 'login' | 'register'
            if (requested) setTab(requested);
            setMessage('');
        }
        window.addEventListener('auth-open', onAuthOpen);
        return () => window.removeEventListener('auth-open', onAuthOpen);
    }, []);

    // ── Register ──
    async function handleRegister(e) {
        e.preventDefault();
        setMessage('');
        setLoading(true);
        try {
            const res = await fetch(`${backend}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.detail || JSON.stringify(data));

            setMessage('Registered successfully! Logging you in…');
            setMsgType('success');

            // Auto-login after successful registration
            await autoLogin(email, password);

        } catch (err) {
            setMessage('Register error: ' + err.message);
            setMsgType('error');
            setLoading(false);
        }
    }

    // ── Login ──
    async function handleLogin(e) {
        e.preventDefault();
        setMessage('');
        setLoading(true);
        try {
            const body = new URLSearchParams();
            body.append('username', email);
            body.append('password', password);

            const res = await fetch(`${backend}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: body.toString()
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.detail || JSON.stringify(data));

            // Store token and email
            localStorage.setItem('token', data.access_token);
            localStorage.setItem('userEmail', email);

            setMessage('Login successful! Redirecting…');
            setMsgType('success');

            // Redirect to profile
            setTimeout(() => {
                window.location.href = 'profile.html';
            }, 600);

        } catch (err) {
            setMessage('Login error: ' + err.message);
            setMsgType('error');
            setLoading(false);
        }
    }

    // ── Auto-login helper (called after register) ──
    async function autoLogin(userEmail, userPassword) {
        try {
            const body = new URLSearchParams();
            body.append('username', userEmail);
            body.append('password', userPassword);

            const res = await fetch(`${backend}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: body.toString()
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.detail || JSON.stringify(data));

            localStorage.setItem('token', data.access_token);
            localStorage.setItem('userEmail', userEmail);

            setMessage('Logged in! Redirecting…');
            setMsgType('success');

            setTimeout(() => {
                window.location.href = 'profile.html';
            }, 600);

        } catch (err) {
            // Auto-login failed, just switch to login tab
            setMessage('Registered! Please log in manually.');
            setMsgType('success');
            setTab('login');
            setLoading(false);
        }
    }

    return (
        <div className="auth-container">
            <h2 className="auth-title">
                {tab === 'login' ? 'Welcome Back' : 'Create Account'}
            </h2>
            <p className="auth-subtitle">
                {tab === 'login'
                    ? 'Sign in to access your dashboard.'
                    : 'Join FrameHire and start freelancing today.'}
            </p>

            <div className="tabs">
                <button
                    className={tab === 'login' ? 'active' : ''}
                    onClick={() => { setTab('login'); setMessage(''); }}
                    disabled={loading}
                >
                    Login
                </button>
                <button
                    className={tab === 'register' ? 'active' : ''}
                    onClick={() => { setTab('register'); setMessage(''); }}
                    disabled={loading}
                >
                    Register
                </button>
            </div>

            {tab === 'login' ? (
                <form onSubmit={handleLogin} className="auth-form">
                    <input
                        placeholder="Email address"
                        type="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        required
                        disabled={loading}
                    />
                    <input
                        placeholder="Password"
                        type="password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        required
                        disabled={loading}
                    />
                    <button type="submit" disabled={loading}>
                        {loading ? 'Signing in…' : 'Login'}
                    </button>
                </form>
            ) : (
                <form onSubmit={handleRegister} className="auth-form">
                    <input
                        placeholder="Email address"
                        type="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        required
                        disabled={loading}
                    />
                    <input
                        placeholder="Password"
                        type="password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        required
                        disabled={loading}
                    />
                    <button type="submit" disabled={loading}>
                        {loading ? 'Creating account…' : 'Register'}
                    </button>
                </form>
            )}

            {message && (
                <div className={`auth-message ${msgType}`}>{message}</div>
            )}
        </div>
    );
}

/* ──── Mount ──── */
function App() {
    return <AuthTabs />;
}

const rootElement = document.getElementById('react-root');
const root = ReactDOM.createRoot(rootElement);
root.render(<App />);
