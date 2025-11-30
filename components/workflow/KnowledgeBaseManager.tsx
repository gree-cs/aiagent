import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, Database, Upload, Search, FileText, Loader2, ChevronRight } from 'lucide-react';
import { api } from '@/lib/api';

interface KnowledgeBase {
    id: string;
    name: string;
    description: string;
    createdAt: string;
}

interface Document {
    id: string;
    filename: string;
    status: string;
    uploadedAt: string;
}

interface SearchResult {
    id: string;
    content: string;
    similarity: number;
}

interface KnowledgeBaseManagerProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function KnowledgeBaseManager({ isOpen, onClose }: KnowledgeBaseManagerProps) {
    const [kbs, setKbs] = useState<KnowledgeBase[]>([]);
    const [selectedKb, setSelectedKb] = useState<KnowledgeBase | null>(null);
    const [documents, setDocuments] = useState<Document[]>([]);
    const [loading, setLoading] = useState(false);
    const [creating, setCreating] = useState(false);

    // Create KB State
    const [newKbName, setNewKbName] = useState("");
    const [newKbDesc, setNewKbDesc] = useState("");
    const [isCreatingKb, setIsCreatingKb] = useState(false);

    // Upload State
    const [uploading, setUploading] = useState(false);

    // Search Test State
    const [searchQuery, setSearchQuery] = useState("");
    const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
    const [searching, setSearching] = useState(false);

    useEffect(() => {
        if (isOpen) {
            loadKbs();
        }
    }, [isOpen]);

    useEffect(() => {
        if (selectedKb) {
            loadDocuments(selectedKb.id);
            setSearchResults([]);
            setSearchQuery("");
        }
    }, [selectedKb]);

    const loadKbs = async () => {
        setLoading(true);
        try {
            const data = await api.get('/api/knowledge-bases');
            setKbs(data);
        } catch (error) {
            console.error("Failed to load KBs", error);
        } finally {
            setLoading(false);
        }
    };

    const loadDocuments = async (kbId: string) => {
        try {
            const data = await api.get(`/api/knowledge-bases/${kbId}/documents`);
            setDocuments(data);
        } catch (error) {
            console.error("Failed to load documents", error);
        }
    };

    const handleCreateKb = async () => {
        if (!newKbName.trim()) return;
        setCreating(true);
        try {
            const newKb = await api.post('/api/knowledge-bases', {
                name: newKbName,
                description: newKbDesc
            });
            setKbs([...kbs, newKb]);
            setNewKbName("");
            setNewKbDesc("");
            setIsCreatingKb(false);
            setSelectedKb(newKb);
        } catch (error) {
            console.error("Failed to create KB", error);
        } finally {
            setCreating(false);
        }
    };

    const handleDeleteKb = async (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (!confirm("Are you sure? This will delete all documents in this KB.")) return;
        try {
            await api.delete(`/api/knowledge-bases/${id}`);
            setKbs(kbs.filter(kb => kb.id !== id));
            if (selectedKb?.id === id) setSelectedKb(null);
        } catch (error) {
            console.error("Failed to delete KB", error);
        }
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!selectedKb || !e.target.files || e.target.files.length === 0) return;

        const file = e.target.files[0];
        const formData = new FormData();
        formData.append('file', file);

        setUploading(true);
        try {
            // Note: api.ts might need adjustment for FormData, usually it handles JSON.
            // Assuming api.post can handle FormData or we use fetch directly.
            // Let's use fetch for FormData to be safe or ensure api wrapper handles it.
            // Here we'll try to use the api wrapper but if it forces JSON headers we might need a workaround.
            // Standard fetch for file upload:
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || ''}/api/knowledge-bases/${selectedKb.id}/documents`, {
                method: 'POST',
                body: formData,
            });

            if (response.ok) {
                loadDocuments(selectedKb.id);
            } else {
                console.error("Upload failed");
            }
        } catch (error) {
            console.error("Failed to upload file", error);
        } finally {
            setUploading(false);
            // Reset input
            e.target.value = '';
        }
    };

    const handleDeleteDocument = async (docId: string) => {
        if (!confirm("Delete this document?")) return;
        try {
            await api.delete(`/api/knowledge-bases/documents/${docId}`);
            setDocuments(documents.filter(d => d.id !== docId));
        } catch (error) {
            console.error("Failed to delete document", error);
        }
    };

    const handleSearch = async () => {
        if (!selectedKb || !searchQuery.trim()) return;
        setSearching(true);
        try {
            const results = await api.get(`/api/knowledge-bases/${selectedKb.id}/search?query=${encodeURIComponent(searchQuery)}`);
            setSearchResults(results);
        } catch (error) {
            console.error("Search failed", error);
        } finally {
            setSearching(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-xl shadow-2xl w-[900px] h-[600px] flex overflow-hidden animate-in zoom-in-95 duration-200">

                {/* Sidebar: KB List */}
                <div className="w-64 bg-slate-50 border-r border-slate-200 flex flex-col">
                    <div className="p-4 border-b border-slate-200 flex items-center justify-between">
                        <h2 className="font-bold text-slate-700 flex items-center gap-2">
                            <Database className="w-4 h-4 text-blue-600" />
                            Knowledge Bases
                        </h2>
                        <button
                            onClick={() => setIsCreatingKb(true)}
                            className="p-1 hover:bg-blue-100 text-blue-600 rounded"
                            title="Create New KB"
                        >
                            <Plus className="w-4 h-4" />
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-2 space-y-1">
                        {isCreatingKb && (
                            <div className="p-2 bg-white border border-blue-200 rounded-lg shadow-sm mb-2">
                                <input
                                    autoFocus
                                    className="w-full text-sm border-b border-slate-200 focus:outline-none mb-2 pb-1"
                                    placeholder="KB Name"
                                    value={newKbName}
                                    onChange={e => setNewKbName(e.target.value)}
                                />
                                <input
                                    className="w-full text-xs text-slate-500 focus:outline-none mb-2"
                                    placeholder="Description (optional)"
                                    value={newKbDesc}
                                    onChange={e => setNewKbDesc(e.target.value)}
                                />
                                <div className="flex justify-end gap-2">
                                    <button
                                        onClick={() => setIsCreatingKb(false)}
                                        className="text-xs text-slate-500 hover:text-slate-700"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleCreateKb}
                                        disabled={creating || !newKbName}
                                        className="text-xs bg-blue-600 text-white px-2 py-1 rounded hover:bg-blue-700 disabled:opacity-50"
                                    >
                                        {creating ? '...' : 'Create'}
                                    </button>
                                </div>
                            </div>
                        )}

                        {kbs.map(kb => (
                            <div
                                key={kb.id}
                                onClick={() => setSelectedKb(kb)}
                                className={`
                                    group flex items-center justify-between p-3 rounded-lg cursor-pointer transition-all
                                    ${selectedKb?.id === kb.id ? 'bg-blue-50 border-blue-200 shadow-sm' : 'hover:bg-slate-100 border border-transparent'}
                                `}
                            >
                                <div className="overflow-hidden">
                                    <div className="font-medium text-sm text-slate-700 truncate">{kb.name}</div>
                                    <div className="text-xs text-slate-400 truncate">{kb.description || 'No description'}</div>
                                </div>
                                <button
                                    onClick={(e) => handleDeleteKb(kb.id, e)}
                                    className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-red-500 transition-opacity"
                                >
                                    <Trash2 className="w-3 h-3" />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Main Area: Documents & Search */}
                <div className="flex-1 flex flex-col bg-white">
                    {selectedKb ? (
                        <>
                            {/* Header */}
                            <div className="p-4 border-b border-slate-100 flex justify-between items-center">
                                <div>
                                    <h3 className="text-lg font-bold text-slate-800">{selectedKb.name}</h3>
                                    <p className="text-sm text-slate-500">{selectedKb.description}</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <label className="cursor-pointer bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium transition-colors">
                                        {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                                        Upload Document
                                        <input
                                            type="file"
                                            className="hidden"
                                            onChange={handleFileUpload}
                                            disabled={uploading}
                                            accept=".txt,.md,.pdf,.docx"
                                        />
                                    </label>
                                    <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg text-slate-400">
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>

                            {/* Content */}
                            <div className="flex-1 overflow-y-auto p-6">
                                {/* Documents List */}
                                <div className="mb-8">
                                    <h4 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
                                        <FileText className="w-4 h-4" />
                                        Documents ({documents.length})
                                    </h4>

                                    {documents.length === 0 ? (
                                        <div className="text-center py-8 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50">
                                            <p className="text-slate-400 text-sm">No documents uploaded yet.</p>
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-1 gap-2">
                                            {documents.map(doc => (
                                                <div key={doc.id} className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-lg hover:shadow-sm transition-shadow">
                                                    <div className="flex items-center gap-3">
                                                        <div className="p-2 bg-slate-100 rounded text-slate-500">
                                                            <FileText className="w-4 h-4" />
                                                        </div>
                                                        <div>
                                                            <div className="text-sm font-medium text-slate-700">{doc.filename}</div>
                                                            <div className="text-xs text-slate-400">
                                                                {new Date(doc.uploadedAt).toLocaleDateString()} • {doc.status}
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <button
                                                        onClick={() => handleDeleteDocument(doc.id)}
                                                        className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Search Test */}
                                <div className="border-t border-slate-100 pt-6">
                                    <h4 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
                                        <Search className="w-4 h-4" />
                                        Test Retrieval
                                    </h4>
                                    <div className="flex gap-2 mb-4">
                                        <input
                                            className="flex-1 px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            placeholder="Ask a question to test retrieval..."
                                            value={searchQuery}
                                            onChange={e => setSearchQuery(e.target.value)}
                                            onKeyDown={e => e.key === 'Enter' && handleSearch()}
                                        />
                                        <button
                                            onClick={handleSearch}
                                            disabled={searching || !searchQuery}
                                            className="px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-900 disabled:opacity-50"
                                        >
                                            {searching ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Search'}
                                        </button>
                                    </div>

                                    <div className="space-y-3">
                                        {searchResults.map((result, idx) => (
                                            <div key={idx} className="p-3 bg-blue-50/50 border border-blue-100 rounded-lg">
                                                <div className="flex justify-between items-start mb-1">
                                                    <span className="text-xs font-bold text-blue-600">Chunk {idx + 1}</span>
                                                    <span className="text-xs text-slate-400">Score: {(result.similarity * 100).toFixed(1)}%</span>
                                                </div>
                                                <p className="text-sm text-slate-700 leading-relaxed">{result.content}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
                            <Database className="w-16 h-16 mb-4 opacity-20" />
                            <p>Select a Knowledge Base to manage</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
