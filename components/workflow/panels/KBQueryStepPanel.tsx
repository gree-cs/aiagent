"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";

interface KnowledgeBase {
    id: string;
    name: string;
    description: string;
}

interface KBQueryStepPanelProps {
    step: any;
    onUpdate: (updatedStep: any) => void;
}

export default function KBQueryStepPanel({ step, onUpdate }: KBQueryStepPanelProps) {
    const [kbs, setKbs] = useState<KnowledgeBase[]>([]);
    const [selectedKb, setSelectedKb] = useState(step.config?.knowledgeBaseId || '');
    const [query, setQuery] = useState(step.config?.query || '');
    const [topK, setTopK] = useState(step.config?.topK || 5);

    useEffect(() => {
        loadKnowledgeBases();
    }, []);

    const loadKnowledgeBases = async () => {
        try {
            const data = await api.get("/api/knowledge-bases");
            setKbs(data);
        } catch (error) {
            console.error("Failed to load knowledge bases", error);
        }
    };

    const handleSave = () => {
        if (!selectedKb) {
            alert("Please select a Knowledge Base");
            return;
        }

        const config = {
            knowledgeBaseId: selectedKb,
            query: query,
            topK: topK
        };

        onUpdate({
            ...step,
            config: config
        });
    };

    return (
        <div className="p-4 space-y-4">
            <h3 className="text-lg font-semibold text-slate-800">Knowledge Base Query</h3>

            <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">
                    Knowledge Base <span className="text-red-500">*</span>
                </label>
                <select
                    value={selectedKb}
                    onChange={(e) => setSelectedKb(e.target.value)}
                    className={`w-full px-3 py-2 bg-white border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-slate-800 ${!selectedKb ? 'border-red-300' : 'border-slate-300'
                        }`}
                >
                    <option value="">Select a knowledge base...</option>
                    {kbs.map(kb => (
                        <option key={kb.id} value={kb.id}>{kb.name}</option>
                    ))}
                </select>
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">
                    Query
                    <span className="text-xs text-slate-400 ml-2">
                        (Use {"{variable}"} for dynamic values)
                    </span>
                </label>
                <textarea
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Enter your query or use variables like {user_input}"
                    rows={4}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-slate-800 resize-none placeholder-slate-400"
                />
                <p className="text-xs text-slate-500 mt-1">
                    Example: "Information about {"{product_name}"}"
                </p>
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">
                    Top-K Results
                </label>
                <input
                    type="number"
                    min="1"
                    max="20"
                    value={topK}
                    onChange={(e) => setTopK(parseInt(e.target.value))}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-slate-800"
                />
                <p className="text-xs text-slate-500 mt-1">
                    Number of relevant chunks to retrieve (1-20)
                </p>
            </div>

            <button
                onClick={handleSave}
                disabled={!selectedKb}
                className={`w-full px-4 py-2 text-white rounded-lg transition-colors shadow-sm ${!selectedKb
                        ? 'bg-slate-300 cursor-not-allowed'
                        : 'bg-purple-600 hover:bg-purple-700'
                    }`}
            >
                Save Configuration
            </button>

            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-xs text-blue-700">
                    💡 <strong>Tip:</strong> The retrieved context will be available in the next step as {"{kb_context}"}
                </p>
            </div>
        </div>
    );
}
