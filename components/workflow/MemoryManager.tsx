import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, Database, Search, Loader2, RefreshCw } from 'lucide-react';
import { api } from '@/lib/api';

interface MemoryItem {
    id: string;
    content: string;
    metadata?: any;
    createdAt?: string;
}

interface MemoryManagerProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function MemoryManager({ isOpen, onClose }: MemoryManagerProps) {
    const [memories, setMemories] = useState<MemoryItem[]>([]);
    const [loading, setLoading] = useState(false);
    const [newMemory, setNewMemory] = useState("");
    const [adding, setAdding] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");

    useEffect(() => {
        if (isOpen) {
            loadMemories();
        }
    }, [isOpen]);

    const loadMemories = async () => {
        setLoading(true);
        try {
            const data = await api.get('/api/memories');
            setMemories(data);
        } catch (error) {
            console.error("Failed to load memories", error);
        } finally {
            setLoading(false);
        }
    };

    const handleAdd = async () => {
        if (!newMemory.trim()) return;
        setAdding(true);
        try {
            await api.post('/api/memories', { content: newMemory });
            setNewMemory("");
            loadMemories();
        } catch (error) {
            console.error("Failed to add memory", error);
        } finally {
            setAdding(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this memory?")) return;
        try {
            await api.delete(`/api/memories/${id}`);
            setMemories(memories.filter(m => m.id !== id));
        } catch (error) {
            console.error("Failed to delete memory", error);
        }
    };

    const filteredMemories = memories.filter(m =>
        m.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (m.metadata && JSON.stringify(m.metadata).toLowerCase().includes(searchQuery.toLowerCase()))
    );

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-xl shadow-2xl w-[800px] max-h-[85vh] flex flex-col animate-in zoom-in-95 duration-200">
                {/* Header */}
                <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50 rounded-t-xl">
                    <div className="flex items-center gap-2">
                        <div className="p-2 bg-purple-100 rounded-lg text-purple-600">
                            <Database className="w-5 h-5" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-slate-800">Memory Manager</h2>
                            <p className="text-xs text-slate-500">Manage agent's long-term knowledge</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-slate-200 rounded-lg transition-colors text-slate-500"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Toolbar: Search & Add */}
                <div className="p-4 border-b border-slate-100 bg-white space-y-3">
                    {/* Add New */}
                    <div className="flex gap-2">
                        <input
                            type="text"
                            value={newMemory}
                            onChange={(e) => setNewMemory(e.target.value)}
                            placeholder="Add a new fact or instruction..."
                            className="flex-1 px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                            onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
                        />
                        <button
                            onClick={handleAdd}
                            disabled={adding || !newMemory.trim()}
                            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 font-medium transition-colors"
                        >
                            {adding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                            Add
                        </button>
                    </div>

                    {/* Search & Refresh */}
                    <div className="flex gap-2">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Search memories..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
                            />
                        </div>
                        <button
                            onClick={loadMemories}
                            className="px-3 py-2 border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-600 flex items-center gap-2 transition-colors"
                            title="Refresh list"
                        >
                            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                        </button>
                    </div>
                </div>

                {/* List */}
                <div className="flex-1 overflow-y-auto p-4 bg-slate-50/50">
                    {loading && memories.length === 0 ? (
                        <div className="flex justify-center py-12">
                            <Loader2 className="w-8 h-8 animate-spin text-purple-400" />
                        </div>
                    ) : filteredMemories.length === 0 ? (
                        <div className="text-center py-16 text-slate-400">
                            <Database className="w-12 h-12 mx-auto mb-3 opacity-20" />
                            <p>No memories found.</p>
                            {searchQuery ? (
                                <p className="text-sm">Try a different search term.</p>
                            ) : (
                                <p className="text-sm">Add some knowledge for the agent to recall.</p>
                            )}
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {filteredMemories.map((item) => (
                                <div
                                    key={item.id}
                                    className="group bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all flex items-start justify-between gap-4"
                                >
                                    <div className="flex-1 min-w-0">
                                        <p className="text-slate-700 text-sm leading-relaxed whitespace-pre-wrap">{item.content}</p>
                                        <div className="mt-2 flex items-center gap-3 text-xs text-slate-400">
                                            <span>{item.createdAt ? new Date(item.createdAt).toLocaleString() : 'Just now'}</span>
                                            {item.metadata && Object.keys(item.metadata).length > 0 && (
                                                <span className="bg-slate-100 px-2 py-0.5 rounded text-slate-500 font-mono">
                                                    {JSON.stringify(item.metadata)}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => handleDelete(item.id)}
                                        className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                                        title="Delete memory"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-3 border-t border-slate-200 bg-slate-50 text-center text-xs text-slate-400 rounded-b-xl">
                    {filteredMemories.length} {filteredMemories.length === 1 ? 'memory' : 'memories'} found
                </div>
            </div>
        </div>
    );
}
