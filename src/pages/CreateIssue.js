// CreateIssue.js - Form where users can create new issues
// Users enter: title, description, priority, assigned to

import React, { useState } from 'react';
import { collection, addDoc, serverTimestamp, query, where, getDocs } from 'firebase/firestore';
import { db, auth } from '../firebase';
import '../styles/CreateIssue.css';

function CreateIssue({ onIssueCreated }) {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [priority, setPriority] = useState('Medium');
    const [assignedTo, setAssignedTo] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    // Check if issue title already exists (similarity check)
    const checkSimilarIssues = async (newTitle) => {
        try {
            const issuesRef = collection(db, 'issues');
            const q = query(issuesRef, where('createdBy', '==', auth.currentUser.email));
            const snapshot = await getDocs(q);

            let similar = null;
            snapshot.forEach((doc) => {
                const docTitle = doc.data().title.toLowerCase();
                const newTitleLower = newTitle.toLowerCase();
                if (docTitle === newTitleLower || docTitle.includes(newTitleLower)) {
                    similar = doc.data();
                }
            });
            return similar;
        } catch (err) {
            console.error('Error checking similar issues:', err);
            return null;
        }
    };

    const handleCreateIssue = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!title.trim()) {
            setError('Title is required');
            return;
        }

        const similar = await checkSimilarIssues(title);

        if (similar) {
            setError(`⚠️ Warning: Similar issue found: "${similar.title}"`);
            return;
        }

        setLoading(true);

        try {
            const issueData = {
                title: title.trim(),
                description: description.trim(),
                priority: priority,
                assignedTo: assignedTo.trim() || 'Unassigned',
                status: 'Open',
                createdBy: auth.currentUser.email,
                createdAt: serverTimestamp(),
            };

            await addDoc(collection(db, 'issues'), issueData);

            setTitle('');
            setDescription('');
            setPriority('Medium');
            setAssignedTo('');
            setSuccess('✅ Issue created successfully!');

            if (onIssueCreated) {
                onIssueCreated();
            }

            setTimeout(() => setSuccess(''), 2000);
        } catch (err) {
            setError('Error creating issue: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="create-issue-container">
            <h2>📝 Create New Issue</h2>

            {error && <div className="message error-message">{error}</div>}
            {success && <div className="message success-message">{success}</div>}

            <form onSubmit={handleCreateIssue}>
                <div className="form-group">
                    <label>Issue Title *</label>
                    <input
                        type="text"
                        placeholder="e.g., Login button not working"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        disabled={loading}
                        required
                    />
                </div>

                <div className="form-group">
                    <label>Description</label>
                    <textarea
                        placeholder="Provide details about the issue..."
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        disabled={loading}
                        rows="4"
                    />
                </div>

                <div className="form-group">
                    <label>Priority</label>
                    <select
                        value={priority}
                        onChange={(e) => setPriority(e.target.value)}
                        disabled={loading}
                    >
                        <option>Low</option>
                        <option>Medium</option>
                        <option>High</option>
                    </select>
                </div>

                <div className="form-group">
                    <label>Assigned To</label>
                    <input
                        type="text"
                        placeholder="Team member name (optional)"
                        value={assignedTo}
                        onChange={(e) => setAssignedTo(e.target.value)}
                        disabled={loading}
                    />
                </div>

                <button type="submit" disabled={loading}>
                    {loading ? 'Creating...' : 'Create Issue'}
                </button>
            </form>
        </div>
    );
}

export default CreateIssue;
