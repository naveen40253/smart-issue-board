// Login.js - Page where users can log in with email and password

import React, { useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebase';
import '../styles/Auth.css';

function Login({ onLoginSuccess }) {
    // State to store email and password values
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // Handle form submission
    const handleLogin = async (e) => {
        e.preventDefault(); // Prevent page reload
        setError(''); // Clear previous errors
        setLoading(true);

        try {
            // Firebase function to sign in user
            // Takes email and password, checks if they match a user
            await signInWithEmailAndPassword(auth, email, password);

            // If successful, call onLoginSuccess to redirect to dashboard
            onLoginSuccess();
        } catch (err) {
            // Show error message if login fails
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-box">
                <h1>🔐 Login</h1>

                {/* Show error message if login fails */}
                {error && <p className="error-message">{error}</p>}

                <form onSubmit={handleLogin}>
                    {/* Email input */}
                    <input
                        type="email"
                        placeholder="Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        disabled={loading}
                    />

                    {/* Password input */}
                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        disabled={loading}
                    />

                    {/* Submit button */}
                    <button type="submit" disabled={loading}>
                        {loading ? 'Logging in...' : 'Login'}
                    </button>
                </form>

                {/* Link to signup page */}
                <p className="auth-link">
                    Don't have account? <a href="/signup">Sign up here</a>
                </p>
            </div>
        </div>
    );
}

export default Login;
