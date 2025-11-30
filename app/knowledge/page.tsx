"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { Upload, FileText, Trash2, Plus, Loader2 } from "lucide-react";

interface KnowledgeBase {
    id: string;
    name: string;
    description: string;
    createdAt: string;
}

interface Document {
    id: string;
    filename: string;
    fileType: string;
    uploadedAt: string;
    status?: string;
}

export default function KnowledgeBaseManager() {
    const [knowledgeBases, setKnowledgeBases] = useState<KnowledgeBase[]>([]);
    const [selectedKb, setSelectedKb] = useState<string | null>(null);
    const [documents, setDocuments] = useState<Document[]>([]);
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);

    // New KB form
    const [showNewKbForm, setShowNewKbForm] = useState(false);
    const [newKbName, setNewKbName] = useState("");
    const [newKbDesc, setNewKbDesc] = useState("");

    useEffect(() => {
        loadKnowledgeBases();
    }, []);

    useEffect(() => {
        if (selectedKb) {
            loadDocuments(selectedKb);
        }
    }, [selectedKb]);

    // Polling for processing documents
    useEffect(() => {
        let interval: NodeJS.Timeout;
        const hasProcessingDocs = documents.some(doc => doc.status === 'PROCESSING');

        if (hasProcessingDocs && selectedKb) {
            interval = setInterval(() => {
                loadDocuments(selectedKb, false); // false = silent reload
            }, 2000);
        }

        return () => {
            if (interval) clearInterval(interval);
        };
    }, [documents, selectedKb]);

    const loadKnowledgeBases = async () => {
        try {
            const kbs = await api.get("/api/knowledge-bases");
            setKnowledgeBases(kbs);
        } catch (error) {
            console.error("Failed to load knowledge bases", error);
        }
    };

    const loadDocuments = async (kbId: string, showLoading = true) => {
        if (showLoading) setLoading(true);
        try {
            const docs = await api.get(`/api/knowledge-bases/${kbId}/documents`);
            setDocuments(docs);
        } catch (error) {
            console.error("Failed to load documents", error);
        } finally {
            if (showLoading) setLoading(false);
        }
    };

    const createKnowledgeBase = async () => {
        if (!newKbName.trim()) return;

        try {
            const kb = await api.post("/api/knowledge-bases", {
                name: newKbName,
                description: newKbDesc
            });
            setKnowledgeBases([...knowledgeBases, kb]);
            setNewKbName("");
            setNewKbDesc("");
            setShowNewKbForm(false);

            // Sync as tools
            await api.post("/api/knowledge-bases/sync-tools", {});
        } catch (error) {
            console.error("Failed to create knowledge base", error);
        }
    };

    const deleteKnowledgeBase = async (id: string) => {
        if (!confirm("Delete this knowledge base and all its documents?")) return;

        try {
            await api.delete(`/api/knowledge-bases/${id}`);
            setKnowledgeBases(knowledgeBases.filter(kb => kb.id !== id));
            if (selectedKb === id) {
                setSelectedKb(null);
                setDocuments([]);
            }
        } catch (error) {
            console.error("Failed to delete knowledge base", error);
        }
    };

    const uploadDocument = async (file: File) => {
        if (!selectedKb) return;

        setUploading(true);
        try {
            const formData = new FormData();
            formData.append("file", file);

            const response = await fetch(`/api/knowledge-bases/${selectedKb}/documents`, {
                method: "POST",
                body: formData
            });

            if (response.ok) {
                await loadDocuments(selectedKb);
            }
        } catch (error) {
            console.error("Failed to upload document", error);
        } finally {
            setUploading(false);
        }
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            uploadDocument(file);
        }
    };

    const deleteDocument = async (docId: string) => {
        try {
            await api.delete(`/api/knowledge-bases/documents/${docId}`);
            setDocuments(documents.filter(doc => doc.id !== docId));
        } catch (error) {
            console.error("Failed to delete document", error);
        }
    };

    const [activeTab, setActiveTab] = useState<'documents' | 'search'>('documents');
    const [searchQuery, setSearchQuery] = useState("");
    const [searchResults, setSearchResults] = useState<any[]>([]);
    const [searching, setSearching] = useState(false);

    const handleSearch = async () => {
        if (!selectedKb || !searchQuery.trim()) return;

        setSearching(true);
        try {
            const results = await api.get(`/api/knowledge-bases/${selectedKb}/search?query=${encodeURIComponent(searchQuery)}`);
            setSearchResults(results);
        } catch (error) {
            console.error("Failed to search knowledge base", error);
        } finally {
            setSearching(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 font-sans p-8 bg-[url('/grid-pattern.svg')]">
            <div className="max-w-7xl mx-auto">
                <header className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
                        <span className="p-2 bg-purple-100 rounded-lg text-purple-600">📚</span>
                        Knowledge Base Manager
                    </h1>
                    <a href="/" className="text-slate-500 hover:text-blue-600 transition-colors">Back to Home</a>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Knowledge Bases List */}
                    <div className="glass-panel p-6 bg-white/80">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-semibold text-slate-800">Knowledge Bases</h2>
                            <button
                                onClick={() => setShowNewKbForm(!showNewKbForm)}
                                className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors shadow-sm"
                            >
                                <Plus size={20} />
                            </button>
                        </div>

                        {showNewKbForm && (
                            <div className="mb-4 p-4 bg-slate-50 rounded-lg space-y-3 border border-slate-200">
                                <input
                                    type="text"
                                    placeholder="Name"
                                    value={newKbName}
                                    onChange={(e) => setNewKbName(e.target.value)}
                                    className="w-full px-3 py-2 bg-white rounded border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 placeholder-slate-400"
                                />
                                <textarea
                                    placeholder="Description"
                                    value={newKbDesc}
                                    onChange={(e) => setNewKbDesc(e.target.value)}
                                    className="w-full px-3 py-2 bg-white rounded border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none text-slate-800 placeholder-slate-400"
                                    rows={3}
                                />
                                <button
                                    onClick={createKnowledgeBase}
                                    className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors shadow-sm"
                                >
                                    Create
                                </button>
                            </div>
                        )}

                        <div className="space-y-2">
                            {knowledgeBases.map((kb) => (
                                <div
                                    key={kb.id}
                                    className={`p-3 rounded-lg cursor-pointer transition-all border ${selectedKb === kb.id
                                        ? "bg-blue-50 border-blue-200 ring-1 ring-blue-500"
                                        : "bg-white border-slate-200 hover:border-blue-300 hover:shadow-sm"
                                        }`}
                                    onClick={() => {
                                        setSelectedKb(kb.id);
                                        setActiveTab('documents');
                                        setSearchResults([]);
                                        setSearchQuery("");
                                    }}
                                >
                                    <div className="flex justify-between items-start">
                                        <div className="flex-1">
                                            <div className={`font-medium ${selectedKb === kb.id ? "text-blue-900" : "text-slate-800"}`}>{kb.name}</div>
                                            {kb.description && (
                                                <div className={`text-xs mt-1 ${selectedKb === kb.id ? "text-blue-700" : "text-slate-500"}`}>
                                                    {kb.description}
                                                </div>
                                            )}
                                        </div>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                deleteKnowledgeBase(kb.id);
                                            }}
                                            className="p-1 hover:bg-rose-100 text-slate-400 hover:text-rose-600 rounded transition-colors"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Main Content Area */}
                    <div className="md:col-span-2 glass-panel p-6 bg-white/80 min-h-[500px]">
                        {selectedKb ? (
                            <>
                                {/* Tabs */}
                                <div className="flex space-x-4 mb-6 border-b border-slate-200 pb-2">
                                    <button
                                        onClick={() => setActiveTab('documents')}
                                        className={`pb-2 px-1 font-medium transition-colors ${activeTab === 'documents'
                                            ? 'text-blue-600 border-b-2 border-blue-600'
                                            : 'text-slate-500 hover:text-slate-700'
                                            }`}
                                    >
                                        Documents
                                    </button>
                                    <button
                                        onClick={() => setActiveTab('search')}
                                        className={`pb-2 px-1 font-medium transition-colors ${activeTab === 'search'
                                            ? 'text-blue-600 border-b-2 border-blue-600'
                                            : 'text-slate-500 hover:text-slate-700'
                                            }`}
                                    >
                                        Search & Retrieve
                                    </button>
                                </div>

                                {activeTab === 'documents' ? (
                                    <>
                                        <div className="flex justify-between items-center mb-4">
                                            <h2 className="text-xl font-semibold text-slate-800">Documents</h2>
                                            <label className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg cursor-pointer transition-colors flex items-center gap-2 shadow-sm">
                                                <Upload size={18} />
                                                Upload Document
                                                <input
                                                    type="file"
                                                    accept=".txt,.md,.markdown"
                                                    onChange={handleFileSelect}
                                                    className="hidden"
                                                    disabled={uploading}
                                                />
                                            </label>
                                        </div>

                                        {uploading && (
                                            <div className="mb-4 p-4 bg-blue-50 text-blue-700 border border-blue-200 rounded-lg flex items-center gap-3">
                                                <Loader2 className="animate-spin" size={20} />
                                                <span>Uploading document...</span>
                                            </div>
                                        )}

                                        {loading ? (
                                            <div className="text-center py-12 text-slate-400">
                                                <Loader2 className="animate-spin mx-auto mb-2" size={32} />
                                                Loading documents...
                                            </div>
                                        ) : documents.length === 0 ? (
                                            <div className="text-center py-12 text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                                                <FileText className="mx-auto mb-3 text-slate-300" size={48} />
                                                <p className="text-slate-500 font-medium">No documents yet</p>
                                                <p className="text-sm mt-2 text-slate-400">Upload TXT or MD files to get started</p>
                                            </div>
                                        ) : (
                                            <div className="space-y-2">
                                                {documents.map((doc) => (
                                                    <div
                                                        key={doc.id}
                                                        className="p-4 bg-white rounded-lg border border-slate-200 hover:border-blue-300 hover:shadow-sm transition-all flex justify-between items-center"
                                                    >
                                                        <div className="flex items-center gap-3">
                                                            <div className="p-2 bg-blue-50 rounded-lg">
                                                                <FileText size={20} className="text-blue-500" />
                                                            </div>
                                                            <div>
                                                                <div className="font-medium text-slate-800 flex items-center gap-2">
                                                                    {doc.filename}
                                                                    {doc.status === 'PROCESSING' && (
                                                                        <span className="text-xs px-2 py-0.5 bg-yellow-100 text-yellow-700 rounded-full flex items-center gap-1">
                                                                            <Loader2 size={10} className="animate-spin" />
                                                                            Processing
                                                                        </span>
                                                                    )}
                                                                    {doc.status === 'FAILED' && (
                                                                        <span className="text-xs px-2 py-0.5 bg-red-100 text-red-700 rounded-full">
                                                                            Failed
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                <div className="text-xs text-slate-500">
                                                                    {doc.fileType.toUpperCase()} • {new Date(doc.uploadedAt).toLocaleDateString()}
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <button
                                                            onClick={() => deleteDocument(doc.id)}
                                                            className="p-2 hover:bg-rose-100 text-slate-400 hover:text-rose-600 rounded transition-colors"
                                                        >
                                                            <Trash2 size={18} />
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </>
                                ) : (
                                    <>
                                        <div className="mb-6">
                                            <div className="flex gap-2">
                                                <input
                                                    type="text"
                                                    placeholder="Search knowledge base..."
                                                    value={searchQuery}
                                                    onChange={(e) => setSearchQuery(e.target.value)}
                                                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                                                    className="flex-1 px-4 py-2 bg-white rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 placeholder-slate-400"
                                                />
                                                <button
                                                    onClick={handleSearch}
                                                    disabled={searching || !searchQuery.trim()}
                                                    className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg transition-colors shadow-sm font-medium"
                                                >
                                                    {searching ? <Loader2 className="animate-spin" size={20} /> : "Search"}
                                                </button>
                                            </div>
                                        </div>

                                        <div className="space-y-4">
                                            {searchResults.length > 0 ? (
                                                searchResults.map((result, index) => (
                                                    <div key={index} className="p-4 bg-white rounded-lg border border-slate-200 shadow-sm hover:shadow-md transition-all">
                                                        <div className="text-xs font-semibold text-blue-600 mb-2 uppercase tracking-wide">
                                                            Relevant Chunk #{index + 1}
                                                        </div>
                                                        <div className="text-slate-700 text-sm leading-relaxed whitespace-pre-wrap">
                                                            {result.content}
                                                        </div>
                                                    </div>
                                                ))
                                            ) : (
                                                !searching && searchQuery && (
                                                    <div className="text-center py-12 text-slate-400">
                                                        <p>No results found for "{searchQuery}"</p>
                                                    </div>
                                                )
                                            )}
                                            {!searching && !searchQuery && (
                                                <div className="text-center py-12 text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                                                    <p className="text-slate-500 font-medium">Enter a query to search</p>
                                                    <p className="text-sm mt-2 text-slate-400">Find relevant information across all documents</p>
                                                </div>
                                            )}
                                        </div>
                                    </>
                                )}
                            </>
                        ) : (
                            <div className="text-center py-12 text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200 h-full flex flex-col items-center justify-center">
                                <FileText className="mx-auto mb-3 text-slate-300" size={48} />
                                <p className="text-slate-500 font-medium">Select a knowledge base to view documents</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
