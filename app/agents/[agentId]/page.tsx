"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Save, Trash2, Bot } from "lucide-react";
import { api } from "@/lib/api";

interface AgentProfile {
    id: string;
    name: string;
    description: string;
    systemPrompt: string;
}

export default function EditAgentPage() {
    const params = useParams();
    const router = useRouter();
    const id = params.agentId as string;

    const [agent, setAgent] = useState<AgentProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (id) {
            fetchAgent();
        }
    }, [id]);

    const fetchAgent = async () => {
        try {
            const data = await api.get(`/api/agent-profiles/${id}`);
            setAgent(data);
        } catch (error) {
            console.error("Failed to fetch agent", error);
            alert("Failed to load agent profile.");
            router.push("/agents");
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        if (!agent) return;
        setSaving(true);
        try {
            await api.put(`/api/agent-profiles/${id}`, agent);
            alert("Agent updated successfully!");
            router.push("/agents");
        } catch (error) {
            console.error("Failed to update agent", error);
            alert("Failed to update agent.");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <div className="p-8 text-center text-slate-500">Loading agent...</div>;
    }

    if (!agent) {
        return <div className="p-8 text-center text-slate-500">Agent not found.</div>;
    }

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 font-sans p-8 relative overflow-hidden">
            <div className="absolute inset-0 bg-grid-pattern opacity-[0.4] pointer-events-none" />

            <div className="max-w-4xl mx-auto relative z-10">
                <header className="flex items-center gap-4 mb-8">
                    <button
                        onClick={() => router.push("/agents")}
                        className="p-2 rounded-xl bg-white border border-slate-200 text-slate-500 hover:text-indigo-600 transition-colors"
                    >
                        <ArrowLeft size={20} />
                    </button>
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Edit Agent</h1>
                        <p className="text-slate-500">Update configuration for {agent.name}</p>
                    </div>
                </header>

                <div className="glass-card p-8 rounded-3xl border border-white/50 shadow-xl">
                    <div className="space-y-6">
                        {/* Name */}
                        <div>
                            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Agent Name</label>
                            <input
                                type="text"
                                value={agent.name}
                                onChange={(e) => setAgent({ ...agent, name: e.target.value })}
                                className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-800 font-medium"
                            />
                        </div>

                        {/* Description */}
                        <div>
                            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Description</label>
                            <input
                                type="text"
                                value={agent.description}
                                onChange={(e) => setAgent({ ...agent, description: e.target.value })}
                                className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-800"
                            />
                        </div>

                        {/* System Prompt */}
                        <div>
                            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">System Prompt</label>
                            <textarea
                                value={agent.systemPrompt}
                                onChange={(e) => setAgent({ ...agent, systemPrompt: e.target.value })}
                                className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-800 font-mono text-sm h-64 resize-none"
                            />
                        </div>

                        {/* Actions */}
                        <div className="flex justify-end gap-4 pt-4 border-t border-slate-100">
                            <button
                                onClick={() => router.push("/agents")}
                                className="px-6 py-3 rounded-xl text-slate-500 font-medium hover:bg-slate-100 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSave}
                                disabled={saving}
                                className="flex items-center gap-2 px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold transition-colors shadow-lg shadow-indigo-500/20"
                            >
                                <Save size={18} />
                                {saving ? "Saving..." : "Save Changes"}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
