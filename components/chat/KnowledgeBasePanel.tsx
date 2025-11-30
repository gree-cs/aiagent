"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { Upload, FileText, Trash2, Plus, ChevronDown, ChevronUp, BookOpen } from "lucide-react";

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
}

export default function KnowledgeBasePanel({ conversationId }: { conversationId: string | null }) {
    const [expanded, setExpanded] = useState(false);
    const [knowledgeBases, setKnowledgeBases] = useState<KnowledgeBase[]>([]);
    const [selectedKb, setSelectedKb] = useState<string | null>(null);
    const [documents, setDocuments] = useState<Document[]>([]);
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);

    const [showNewKbForm, setShowNewKbForm] = useState(false);
    const [newKbName, setNewKbName] = useState("");
    const [newKbDesc, setNewKbDesc] = useState("");

    useEffect(() => {
        if (expanded) {
            loadKnowledgeBases();
        }
    }, [expanded]);

    useEffect(() => {
        if (selectedKb) {
            loadDocuments(selectedKb);
        }
    }, [selectedKb]);

    const loadKnowledgeBases = async () => {
        try {
            const kbs = await api.get("/api/knowledge-bases");
            setKnowledgeBases(kbs);
        } catch (error) {
            console.error("Failed to load knowledge bases", error);
        }
    };

    const loadDocuments = async (kbId: string) => {
        setLoading(true);
        try {
            const docs = await api.get(`/api/knowledge-bases/${kbId}/documents`);
            setDocuments(docs);
        } catch (error) {
            console.error("Failed to load documents", error);
        } finally {
            setLoading(false);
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

            await api.post("/api/knowledge-bases/sync-tools", {});
        } catch (error) {
            console.error("Failed to create knowledge base", error);
        }
    };

    const uploadDocument = async (file: File) => {
        if (!selectedKb) return;

        setUploading(true);
        try {
            const formData = new FormData();
            formData.append("file", file);

            // Use relative URL which will be proxied or handled by base URL configuration
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || ''}/api/knowledge-bases/${selectedKb}/documents`, {
                method: "POST",
                body: formData
            });

            if (response.ok) {
                await loadDocuments(selectedKb);
            } else {
                console.error("Upload failed", await response.text());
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

    const deleteKnowledgeBase = async (id: string) => {
        if (!confirm("Delete this knowledge base?")) return;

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

    return (
        <div className="border-b border-slate-200 glass-panel bg-white/50">
            {/* Header */}
            <div
                onClick={() => setExpanded(!expanded)}
                className="flex items-center justify-between p-4 cursor-pointer hover:bg-slate-50 transition-colors"
            >
                <div className="flex items-center gap-2">
                    <BookOpen size={18} className="text-purple-600" />
                    <span className="font-semibold text-slate-800">Knowledge Bases</span>
                    {knowledgeBases.length > 0 && (
                        <span className="px-2 py-0.5 text-xs bg-purple-100 text-purple-700 rounded-full border border-purple-200">
                            {knowledgeBases.length} bases
                        </span>
                    )}
                </div>
                {expanded ? <ChevronUp size={18} className="text-slate-500" /> : <ChevronDown size={18} className="text-slate-500" />}
            </div>

            {/* Content */}
            {expanded && (
                <div className="p-4 pt-0 max-h-96 overflow-y-auto">
                    <div className="grid grid-cols-2 gap-3">
                        {/* KB List */}
                        <div className="space-y-2">
                            <div className="flex justify-between items-center mb-2">
                                <div className="text-xs text-slate-500 uppercase font-semibold">Bases</div>
                                <button
                                    onClick={() => setShowNewKbForm(!showNewKbForm)}
                                    className="p-1 bg-purple-600 text-white hover:bg-purple-700 rounded transition-colors shadow-sm"
                                >
                                    <Plus size={14} />
                                </button>
                            </div>

                            {showNewKbForm && (
                                <div className="p-3 bg-slate-50 rounded-lg space-y-2 border border-slate-200">
                                    <input
                                        type="text"
                                        placeholder="Name"
                                        value={newKbName}
                                        onChange={(e) => setNewKbName(e.target.value)}
                                        className="w-full px-2 py-1 text-sm bg-white rounded border border-slate-300 focus:outline-none focus:ring-2 focus:ring-purple-500 text-slate-800 placeholder-slate-400"
                                    />
                                    <input
                                        type="text"
                                        placeholder="Description"
                                        value={newKbDesc}
                                        onChange={(e) => setNewKbDesc(e.target.value)}
                                        className="w-full px-2 py-1 text-sm bg-white rounded border border-slate-300 focus:outline-none focus:ring-2 focus:ring-purple-500 text-slate-800 placeholder-slate-400"
                                    />
                                    <button
                                        onClick={createKnowledgeBase}
                                        className="w-full px-3 py-1 text-sm bg-purple-600 text-white hover:bg-purple-700 rounded transition-colors shadow-sm"
                                    >
                                        Create
                                    </button>
                                </div>
                            )}

                            {knowledgeBases.map((kb) => (
                                <div
                                    key={kb.id}
                                    className={`p-2 rounded cursor-pointer transition-all border ${selectedKb === kb.id
                                        ? "bg-purple-50 border-purple-200 ring-1 ring-purple-500"
                                        : "bg-white border-slate-200 hover:border-purple-300 hover:shadow-sm"
                                        }`}
                                    onClick={() => setSelectedKb(kb.id)}
                                >
                                    <div className="flex justify-between items-start">
                                        <div className="flex-1 min-w-0">
                                            <div className={`text-sm font-medium truncate ${selectedKb === kb.id ? "text-purple-900" : "text-slate-700"}`}>{kb.name}</div>
                                            {kb.description && (
                                                <div className={`text-xs truncate mt-0.5 ${selectedKb === kb.id ? "text-purple-700" : "text-slate-500"}`}>
                                                    {kb.description}
                                                </div>
                                            )}
                                        </div>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                deleteKnowledgeBase(kb.id);
                                            }}
                                            className="p-1 hover:bg-red-100 text-slate-400 hover:text-red-600 rounded ml-2 transition-colors"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Documents */}
                        <div className="space-y-2">
                            {selectedKb ? (
                                <>
                                    <div className="flex justify-between items-center mb-2">
                                        <div className="text-xs text-slate-500 uppercase font-semibold">Documents</div>
                                        <label className="px-2 py-1 text-xs bg-purple-600 text-white hover:bg-purple-700 rounded cursor-pointer transition-colors shadow-sm">
                                            <Upload size={14} className="inline mr-1" />
                                            Upload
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
                                        <div className="p-2 bg-purple-50 text-purple-700 border border-purple-200 rounded text-xs">
                                            Processing...
                                        </div>
                                    )}

                                    {documents.map((doc) => (
                                        <div
                                            key={doc.id}
                                            className="p-2 bg-white rounded border border-slate-200 hover:border-purple-300 hover:shadow-sm transition-all flex justify-between items-center"
                                        >
                                            <div className="flex items-center gap-2 flex-1 min-w-0">
                                                <FileText size={14} className="text-purple-500 flex-shrink-0" />
                                                <div className="text-sm truncate text-slate-700">{doc.filename}</div>
                                            </div>
                                            <button
                                                onClick={() => deleteDocument(doc.id)}
                                                className="p-1 hover:bg-red-100 text-slate-400 hover:text-red-600 rounded transition-colors"
                                            >
                                                <Trash2 size={12} />
                                            </button>
                                        </div>
                                    ))}
                                </>
                            ) : (
                                <div className="text-center py-8 text-slate-400 text-xs bg-slate-50 rounded border border-dashed border-slate-200">
                                    Select a knowledge base
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
