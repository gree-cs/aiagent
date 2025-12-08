import React, { useState, useEffect } from 'react';
import { WorkflowVersion } from '../../types/workflow';
import { api } from '../../lib/api';
import { format } from 'date-fns';
import { History, RotateCcw, Plus, Loader2 } from 'lucide-react';

interface VersionHistoryPanelProps {
    workflowId: string;
    onRestore: () => void;
    isOpen: boolean;
    onClose: () => void;
}

export const VersionHistoryPanel: React.FC<VersionHistoryPanelProps> = ({
    workflowId,
    onRestore,
    isOpen,
    onClose
}) => {
    const [versions, setVersions] = useState<WorkflowVersion[]>([]);
    const [loading, setLoading] = useState(false);
    const [creating, setCreating] = useState(false);
    const [restoring, setRestoring] = useState<string | null>(null);

    // New version form state
    const [newVersionName, setNewVersionName] = useState('');
    const [newVersionDesc, setNewVersionDesc] = useState('');
    const [showCreateForm, setShowCreateForm] = useState(false);

    useEffect(() => {
        if (isOpen && workflowId) {
            fetchVersions();
        }
    }, [isOpen, workflowId]);

    const fetchVersions = async () => {
        setLoading(true);
        try {
            const data = await api.getVersions(workflowId);
            setVersions(data);
        } catch (error) {
            console.error('Failed to fetch versions:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateVersion = async () => {
        if (!newVersionName.trim()) return;

        setCreating(true);
        try {
            await api.createVersion(workflowId, newVersionName, newVersionDesc);
            setNewVersionName('');
            setNewVersionDesc('');
            setShowCreateForm(false);
            await fetchVersions();
        } catch (error) {
            console.error('Failed to create version:', error);
            alert('Failed to create version');
        } finally {
            setCreating(false);
        }
    };

    const handleRestore = async (versionId: string) => {
        if (!confirm('Are you sure you want to restore this version? Current unsaved changes will be lost.')) return;

        setRestoring(versionId);
        try {
            await api.restoreVersion(workflowId, versionId);
            onRestore(); // Callback to refresh workflow
            onClose();
        } catch (error) {
            console.error('Failed to restore version:', error);
            alert('Failed to restore version');
        } finally {
            setRestoring(null);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-y-0 right-0 w-96 bg-white shadow-xl transform transition-transform duration-300 ease-in-out z-50 flex flex-col border-l border-gray-200">
            <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
                <div className="flex items-center gap-2">
                    <History className="w-5 h-5 text-gray-600" />
                    <h2 className="text-lg font-semibold text-gray-800">Version History</h2>
                </div>
                <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
                    ✕
                </button>
            </div>

            <div className="p-4 border-b border-gray-200 bg-white">
                {!showCreateForm ? (
                    <button
                        onClick={() => setShowCreateForm(true)}
                        className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                    >
                        <Plus className="w-4 h-4" />
                        Create New Version
                    </button>
                ) : (
                    <div className="space-y-3 bg-gray-50 p-3 rounded-md border border-gray-200">
                        <input
                            type="text"
                            placeholder="Version Name (e.g., v1.0)"
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={newVersionName}
                            onChange={(e) => setNewVersionName(e.target.value)}
                        />
                        <textarea
                            placeholder="Description (optional)"
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                            rows={2}
                            value={newVersionDesc}
                            onChange={(e) => setNewVersionDesc(e.target.value)}
                        />
                        <div className="flex gap-2 justify-end">
                            <button
                                onClick={() => setShowCreateForm(false)}
                                className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleCreateVersion}
                                disabled={creating || !newVersionName.trim()}
                                className="px-3 py-1 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 flex items-center gap-1"
                            >
                                {creating && <Loader2 className="w-3 h-3 animate-spin" />}
                                Save
                            </button>
                        </div>
                    </div>
                )}
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
                {loading ? (
                    <div className="flex justify-center py-8">
                        <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
                    </div>
                ) : versions.length === 0 ? (
                    <div className="text-center text-gray-500 py-8">
                        No versions saved yet.
                    </div>
                ) : (
                    versions.map((version) => (
                        <div key={version.id} className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                            <div className="flex justify-between items-start mb-2">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className="font-semibold text-gray-800">{version.name}</span>
                                        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                                            v{version.versionNumber}
                                        </span>
                                    </div>
                                    <div className="text-xs text-gray-500 mt-1">
                                        {format(new Date(version.createdAt), 'MMM d, yyyy HH:mm')}
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleRestore(version.id)}
                                    disabled={restoring === version.id}
                                    className="text-blue-600 hover:text-blue-800 p-1 rounded hover:bg-blue-50 transition-colors"
                                    title="Restore this version"
                                >
                                    {restoring === version.id ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                    ) : (
                                        <RotateCcw className="w-4 h-4" />
                                    )}
                                </button>
                            </div>
                            {version.description && (
                                <p className="text-sm text-gray-600 mt-2 border-t border-gray-100 pt-2">
                                    {version.description}
                                </p>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};
