// App.js - Main application component
// Handles routing (page navigation) and user authentication state

import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebase';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import './App.css';

function App() {
    // State to track if user is logged in
    const [user, setUser] = useState(null);
    // State to track if authentication is still loading
    const [loading, setLoading] = useState(true);

    // Check if user is already logged in when app starts
    useEffect(() => {
        // Firebase listener - detects when authentication state changes
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser); // Set user if logged in, null if not
            setLoading(false); // Done loading
        });

        // Cleanup function - stops listening when component unmounts
        return unsubscribe;
    }, []);

    // Show loading message while checking authentication
    if (loading) {
        return <div style={{ textAlign: 'center', marginTop: '50px' }}>Loading...</div>;
    }

    return (
        <Router>
            <Routes>
                {/* Route: / (Home) - Shows Dashboard if logged in, Login if not */}
                <Route
                    path="/"
                    element={
                        user ? (
                            <Dashboard user={user} onLogout={() => setUser(null)} />
                        ) : (
                            <Navigate to="/login" replace />
                        )
                    }
                />

                {/* Route: /login - Login page */}
                <Route
                    path="/login"
                    element={
                        user ? (
                            <Navigate to="/" replace />
                        ) : (
                            <Login onLoginSuccess={() => { }} />
                        )
                    }
                />

                {/* Route: /signup - Signup page */}
                <Route
                    path="/signup"
                    element={
                        user ? (
                            <Navigate to="/" replace />
                        ) : (
                            <Signup onSignupSuccess={() => { }} />
                        )
                    }
                />

                {/* Catch-all route - redirect unknown paths to home */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </Router>
    );
}

export default App;
