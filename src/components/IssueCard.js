// IssueCard.js - Component to display a single issue
// Shows: title, description, status, priority, who created it

import React, { useState } from 'react';
import { doc, deleteDoc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import '../styles/IssueCard.css';

function IssueCard({ issue, id, onUpdate }) {
    // State for editing
    const [isEditing, setIsEditing] = useState(false);
    const [editTitle, setEditTitle] = useState(issue.title);
    const [editDescription, setEditDescription] = useState(issue.description);
    const [editPriority, setEditPriority] = useState(issue.priority);
    const [editStatus, setEditStatus] = useState(issue.status);
    const [editAssignedTo, setEditAssignedTo] = useState(issue.assignedTo);
    const [loading, setLoading] = useState(false);
    const [statusError, setStatusError] = useState(''); // Error message for invalid status changes

    // Format the date to be readable
    const formatDate = (timestamp) => {
        if (!timestamp) return 'N/A';
        const date = new Date(timestamp.seconds * 1000);
        return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
    };

    // Color based on priority
    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'High':
                return '#e74c3c';
            case 'Medium':
                return '#f39c12';
            case 'Low':
                return '#27ae60';
            default:
                return '#95a5a6';
        }
    };

    // Color based on status
    const getStatusColor = (status) => {
        switch (status) {
            case 'Open':
                return '#3498db';
            case 'In Progress':
                return '#f39c12';
            case 'Done':
                return '#27ae60';
            default:
                return '#95a5a6';
        }
    };

    // Validate status transition - enforce Open → In Progress → Done workflow
    const isValidStatusTransition = (currentStatus, newStatus) => {
        // If status hasn't changed, it's valid
        if (currentStatus === newStatus) {
            return { valid: true };
        }

        // Define allowed transitions
        const transitions = {
            'Open': ['In Progress', 'Open'], // Can go to In Progress or stay Open
            'In Progress': ['Done', 'Open', 'In Progress'], // Can go to Done, back to Open, or stay
            'Done': ['Open', 'In Progress', 'Done'], // Can go back to Open or In Progress, or stay
        };

        const allowedTransitions = transitions[currentStatus] || [];

        if (!allowedTransitions.includes(newStatus)) {
            // Block invalid transition
            if (currentStatus === 'Open' && newStatus === 'Done') {
                return {
                    valid: false,
                    message: '❌ Cannot go directly from Open to Done. Please move to "In Progress" first.',
                };
            }
            return {
                valid: false,
                message: `❌ Cannot transition from ${currentStatus} to ${newStatus}`,
            };
        }

        return { valid: true };
    };

    // Handle status change with validation
    const handleStatusChange = (newStatus) => {
        const validation = isValidStatusTransition(issue.status, newStatus);

        if (!validation.valid) {
            setStatusError(validation.message);
            setEditStatus(issue.status); // Revert to original status
            return;
        }

        setStatusError(''); // Clear error if valid
        setEditStatus(newStatus);
    };

    // Delete issue from Firestore
    const handleDelete = async () => {
        if (window.confirm('Are you sure you want to delete this issue?')) {
            try {
                await deleteDoc(doc(db, 'issues', id));
                if (onUpdate) onUpdate(); // Refresh parent list
            } catch (err) {
                console.error('Error deleting issue:', err);
                alert('Error deleting issue: ' + err.message);
            }
        }
    };

    // Save edited issue to Firestore
    const handleSaveEdit = async () => {
        if (!editTitle.trim()) {
            alert('Title is required');
            return;
        }

        setLoading(true);
        try {
            await updateDoc(doc(db, 'issues', id), {
                title: editTitle.trim(),
                description: editDescription.trim(),
                priority: editPriority,
                status: editStatus,
                assignedTo: editAssignedTo.trim() || 'Unassigned',
            });
            setIsEditing(false);
            if (onUpdate) onUpdate(); // Refresh parent list
        } catch (err) {
            console.error('Error updating issue:', err);
            alert('Error updating issue: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    // Cancel editing
    const handleCancel = () => {
        setEditTitle(issue.title);
        setEditDescription(issue.description);
        setEditPriority(issue.priority);
        setEditStatus(issue.status);
        setEditAssignedTo(issue.assignedTo);
        setStatusError('');
        setIsEditing(false);
    };

    return (
        <div className="issue-card">
            {isEditing ? (
                // Edit Mode
                <div className="issue-edit-form">
                    <h3>Edit Issue</h3>

                    <div className="edit-form-group">
                        <label>Title *</label>
                        <input
                            type="text"
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            disabled={loading}
                            placeholder="Issue title"
                        />
                    </div>

                    <div className="edit-form-group">
                        <label>Description</label>
                        <textarea
                            value={editDescription}
                            onChange={(e) => setEditDescription(e.target.value)}
                            disabled={loading}
                            placeholder="Issue description"
                            rows="3"
                        />
                    </div>

                    <div className="edit-form-row">
                        <div className="edit-form-group">
                            <label>Priority</label>
                            <select
                                value={editPriority}
                                onChange={(e) => setEditPriority(e.target.value)}
                                disabled={loading}
                            >
                                <option>Low</option>
                                <option>Medium</option>
                                <option>High</option>
                            </select>
                        </div>

                        <div className="edit-form-group">
                            <label>Status</label>
                            <select
                                value={editStatus}
                                onChange={(e) => handleStatusChange(e.target.value)}
                                disabled={loading}
                            >
                                <option>Open</option>
                                <option>In Progress</option>
                                <option>Done</option>
                            </select>
                            {statusError && (
                                <div className="status-error-message">{statusError}</div>
                            )}
                        </div>

                        <div className="edit-form-group">
                            <label>Assigned To</label>
                            <input
                                type="text"
                                value={editAssignedTo}
                                onChange={(e) => setEditAssignedTo(e.target.value)}
                                disabled={loading}
                                placeholder="Team member (optional)"
                            />
                        </div>
                    </div>

                    <div className="edit-form-actions">
                        <button
                            onClick={handleSaveEdit}
                            disabled={loading}
                            className="btn-save"
                        >
                            {loading ? 'Saving...' : '💾 Save'}
                        </button>
                        <button
                            onClick={handleCancel}
                            disabled={loading}
                            className="btn-cancel"
                        >
                            ✕ Cancel
                        </button>
                    </div>
                </div>
            ) : (
                // View Mode
                <>
                    <div className="issue-header">
                        <h3>{issue.title}</h3>
                        <div className="issue-badges">
                            <span
                                className="badge priority-badge"
                                style={{ backgroundColor: getPriorityColor(issue.priority) }}
                            >
                                {issue.priority}
                            </span>
                            <span
                                className="badge status-badge"
                                style={{ backgroundColor: getStatusColor(issue.status) }}
                            >
                                {issue.status}
                            </span>
                        </div>
                    </div>

                    <p className="issue-description">{issue.description || 'No description'}</p>

                    <div className="issue-details">
                        <div className="detail-item">
                            <strong>Assigned To:</strong> {issue.assignedTo}
                        </div>
                        <div className="detail-item">
                            <strong>Created By:</strong> {issue.createdBy}
                        </div>
                        <div className="detail-item">
                            <strong>Created:</strong> {formatDate(issue.createdAt)}
                        </div>
                    </div>

                    {/* Action buttons */}
                    <div className="issue-actions">
                        <button
                            onClick={() => setIsEditing(true)}
                            className="btn-small"
                        >
                            ✏️ Edit
                        </button>
                        <button
                            onClick={handleDelete}
                            className="btn-small btn-danger"
                        >
                            🗑️ Delete
                        </button>
                    </div>
                </>
            )}
        </div>
    );
}

export default IssueCard;
