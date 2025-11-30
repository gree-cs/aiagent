import React, { useState, useEffect } from 'react';
import { Trash2, Search, RefreshCw, Database } from 'lucide-react';
import { api } from '../../lib/api';

interface Memory {
    id: string;
    content: string;
    metadata: any;
    createdAt: string;
}

const MemoryManager = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
    const [memories, setMemories] = useState<Memory[]>([]);
    const [loading, setLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const fetchMemories = async () => {
        setLoading(true);
        try {
            const response = await api.get('/api/memories');
            setMemories(response.data);
        } catch (error) {
            console.error('Failed to fetch memories:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this memory?')) return;
        try {
            await api.delete(`/api/memories/${id}`);
            setMemories(memories.filter(m => m.id !== id));
        } catch (error) {
            console.error('Failed to delete memory:', error);
        }
    };

    useEffect(() => {
        if (isOpen) {
            fetchMemories();
        }
    }, [isOpen]);

    const filteredMemories = memories.filter(m =>
        m.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        JSON.stringify(m.metadata).toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="flex h-[80vh] w-[800px] flex-col rounded-xl bg-background shadow-2xl">
                {/* Header */}
                <div className="flex items-center justify-between border-b p-4">
                    <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-100 text-purple-600">
                            <Database size={18} />
                        </div>
                        <div>
                            <h2 className="text-lg font-semibold">Memory Manager</h2>
                            <p className="text-xs text-muted-foreground">View and manage long-term memories</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="rounded-full p-1 hover:bg-muted">
                        <span className="sr-only">Close</span>
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Toolbar */}
                <div className="flex items-center gap-2 border-b p-4 bg-muted/30">
                    <div className="relative flex-1">
                        <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                        <input
                            type="text"
                            placeholder="Search memories..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="h-9 w-full rounded-md border bg-background pl-8 text-sm outline-none focus:ring-1 focus:ring-primary"
                        />
                    </div>
                    <button
                        onClick={fetchMemories}
                        className="flex items-center gap-2 rounded-md border bg-background px-3 py-2 text-sm font-medium hover:bg-muted"
                        disabled={loading}
                    >
                        <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
                        Refresh
                    </button>
                </div>

                {/* List */}
                <div className="flex-1 overflow-y-auto p-4">
                    {loading && memories.length === 0 ? (
                        <div className="flex h-full items-center justify-center text-muted-foreground">
                            Loading memories...
                        </div>
                    ) : filteredMemories.length === 0 ? (
                        <div className="flex h-full flex-col items-center justify-center text-muted-foreground">
                            <Database size={48} className="mb-4 opacity-20" />
                            <p>No memories found</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {filteredMemories.map((memory) => (
                                <div key={memory.id} className="group relative rounded-lg border bg-card p-4 transition-all hover:shadow-md">
                                    <div className="pr-8">
                                        <p className="text-sm text-foreground whitespace-pre-wrap">{memory.content}</p>
                                        {memory.metadata && Object.keys(memory.metadata).length > 0 && (
                                            <div className="mt-2 rounded bg-muted/50 p-2 text-xs font-mono text-muted-foreground">
                                                {typeof memory.metadata === 'string' ? memory.metadata : JSON.stringify(memory.metadata, null, 2)}
                                            </div>
                                        )}
                                        <div className="mt-2 text-[10px] text-muted-foreground">
                                            Created: {new Date(memory.createdAt).toLocaleString()}
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => handleDelete(memory.id)}
                                        className="absolute right-2 top-2 rounded p-2 text-muted-foreground opacity-0 hover:bg-destructive/10 hover:text-destructive group-hover:opacity-100 transition-opacity"
                                        title="Delete Memory"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MemoryManager;
