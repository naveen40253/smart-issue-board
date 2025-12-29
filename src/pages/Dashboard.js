// Dashboard.js - Main page after user logs in
// Shows user's email and welcome message
// Also allows user to create and view issues

import React, { useState, useEffect } from 'react';
import { signOut } from 'firebase/auth';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { auth, db } from '../firebase';
import CreateIssue from './CreateIssue';
import IssueCard from '../components/IssueCard';
import '../styles/Dashboard.css';

function Dashboard({ user, onLogout }) {
    // State for issues
    const [issues, setIssues] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showCreateForm, setShowCreateForm] = useState(false);

    // State for filters
    const [statusFilter, setStatusFilter] = useState('All');
    const [priorityFilter, setPriorityFilter] = useState('All');

    // Fetch issues from Firestore
    const fetchIssues = async () => {
        setLoading(true);
        try {
            // Query issues created by current user
            const issuesRef = collection(db, 'issues');
            const q = query(issuesRef, where('createdBy', '==', user.email));
            const snapshot = await getDocs(q);

            // Convert to array with id
            const issuesList = [];
            snapshot.forEach((doc) => {
                issuesList.push({ id: doc.id, ...doc.data() });
            });

            // Sort by newest first
            issuesList.sort((a, b) => b.createdAt - a.createdAt);
            setIssues(issuesList);
        } catch (err) {
            console.error('Error fetching issues:', err);
        } finally {
            setLoading(false);
        }
    };

    // Fetch issues when component loads
    useEffect(() => {
        fetchIssues();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user.email]);

    // Handle logout
    const handleLogout = async () => {
        try {
            // Firebase function to sign out the current user
            await signOut(auth);

            // Call onLogout to go back to login page
            onLogout();
        } catch (err) {
            console.error('Error logging out:', err);
        }
    };

    // Handle issue created - refresh list
    const handleIssueCreated = () => {
        fetchIssues();
        setShowCreateForm(false);
    };

    // Filter issues based on selected filters
    const filteredIssues = issues.filter((issue) => {
        const statusMatch = statusFilter === 'All' || issue.status === statusFilter;
        const priorityMatch = priorityFilter === 'All' || issue.priority === priorityFilter;
        return statusMatch && priorityMatch;
    });

    return (
        <div className="dashboard-container">
            <div className="navbar">
                <h1>🎯 Smart Issue Board</h1>
                <button onClick={handleLogout} className="logout-btn">Logout</button>
            </div>

            <div className="dashboard-content">
                <div className="dashboard-header">
                    <div>
                        <h2>Welcome, {user.email}!</h2>
                        <p>Total Issues: <strong>{issues.length}</strong></p>
                    </div>
                    <button
                        className="btn-create-issue"
                        onClick={() => setShowCreateForm(!showCreateForm)}
                    >
                        {showCreateForm ? '✕ Close' : '+ Create Issue'}
                    </button>
                </div>

                {/* Show create issue form if button clicked */}
                {showCreateForm && (
                    <CreateIssue onIssueCreated={handleIssueCreated} />
                )}

                {/* Filter Section */}
                <div className="filter-section">
                    <div className="filter-group">
                        <label htmlFor="status-filter">Status:</label>
                        <select
                            id="status-filter"
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="filter-select"
                        >
                            <option>All</option>
                            <option>Open</option>
                            <option>In Progress</option>
                            <option>Done</option>
                        </select>
                    </div>

                    <div className="filter-group">
                        <label htmlFor="priority-filter">Priority:</label>
                        <select
                            id="priority-filter"
                            value={priorityFilter}
                            onChange={(e) => setPriorityFilter(e.target.value)}
                            className="filter-select"
                        >
                            <option>All</option>
                            <option>Low</option>
                            <option>Medium</option>
                            <option>High</option>
                        </select>
                    </div>
                </div>

                {/* Show issues list */}
                <div className="issues-section">
                    <h3>📋 Your Issues ({filteredIssues.length})</h3>
                    {loading ? (
                        <p>Loading issues...</p>
                    ) : filteredIssues.length === 0 ? (
                        <p className="no-issues">
                            {issues.length === 0
                                ? 'No issues created yet. Create one to get started!'
                                : 'No issues match your filters.'}
                        </p>
                    ) : (
                        <div className="issues-list">
                            {filteredIssues.map((issue) => (
                                <IssueCard
                                    key={issue.id}
                                    issue={issue}
                                    id={issue.id}
                                    onUpdate={fetchIssues}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Dashboard;
