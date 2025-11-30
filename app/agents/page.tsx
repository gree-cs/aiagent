"use client";

import { useState, useEffect } from "react";
import { Trash2, Plus, Edit3, Bot } from "lucide-react";
import { api } from "@/lib/api";

interface AgentProfile {
    id: string;
    name: string;
    description: string;
    systemPrompt: string;
}

export default function AgentsPage() {
    const [agents, setAgents] = useState<AgentProfile[]>([]);
    const [newAgentName, setNewAgentName] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchAgents();
    }, []);

    const fetchAgents = async () => {
        try {
            const data = await api.get("/api/agent-profiles");
            setAgents(data);
        } catch (error) {
            console.error("Failed to fetch agents", error);
        }
    };

    const createAgent = async () => {
        if (!newAgentName.trim()) return;
        setLoading(true);
        try {
            const newAgent = await api.post("/api/agent-profiles", {
                name: newAgentName,
                description: "Created via UI",
                systemPrompt: "You are a helpful assistant."
            });
            setAgents([...agents, newAgent]);
            setNewAgentName("");
        } catch (error) {
            console.error("Failed to create agent", error);
        } finally {
            setLoading(false);
        }
    };

    const deleteAgent = async (id: string) => {
        if (!confirm("Are you sure you want to delete this agent?")) {
            return;
        }
        try {
            await api.delete(`/api/agent-profiles/${id}`);
            setAgents(agents.filter(a => a.id !== id));
        } catch (error) {
            console.error("Failed to delete agent", error);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 font-sans p-8 relative overflow-hidden">
            <div className="absolute inset-0 bg-grid-pattern opacity-[0.4] pointer-events-none" />

            <header className="flex justify-between items-center mb-12 relative z-10">
                <div>
                    <h1 className="text-4xl font-bold text-slate-900 tracking-tight">Agents</h1>
                    <p className="text-slate-500 mt-2">Manage your AI agent profiles.</p>
                </div>
                <a href="/" className="text-slate-500 hover:text-indigo-600 transition-colors font-medium">Back to Home</a>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 relative z-10">
                {/* Create New Agent Panel */}
                <div className="lg:col-span-4">
                    <div className="glass-card p-8 rounded-3xl sticky top-8">
                        <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center mb-6 text-indigo-600">
                            <Plus size={24} />
                        </div>
                        <h2 className="text-xl font-bold mb-2 text-slate-900">Create New Agent</h2>
                        <p className="text-slate-500 text-sm mb-6">Define a new agent persona.</p>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Agent Name</label>
                                <input
                                    type="text"
                                    value={newAgentName}
                                    onChange={(e) => setNewAgentName(e.target.value)}
                                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-800 placeholder-slate-400"
                                    placeholder="e.g., Support Bot"
                                />
                            </div>
                            <button
                                onClick={createAgent}
                                disabled={loading}
                                className="w-full btn-primary py-3.5 rounded-xl font-semibold transition-all disabled:opacity-50 shadow-lg shadow-indigo-500/20"
                            >
                                {loading ? "Creating..." : "Create Agent"}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Agent List */}
                <div className="lg:col-span-8 space-y-4">
                    {agents.length === 0 ? (
                        <div className="text-slate-400 italic text-center py-12 border-2 border-dashed border-slate-200 rounded-3xl">
                            No agents found. Create one to get started.
                        </div>
                    ) : (
                        agents.map((agent) => (
                            <div key={agent.id} className="glass-card p-6 rounded-2xl hover:shadow-md transition-all flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 group border border-white/50">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-1">
                                        <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-600">
                                            <Bot size={18} />
                                        </div>
                                        <h3 className="text-lg font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">{agent.name}</h3>
                                    </div>
                                    <p className="text-sm text-slate-500 line-clamp-2">{agent.description}</p>
                                </div>

                                <div className="flex items-center gap-2">
                                    <a
                                        href={`/agents/${agent.id}`}
                                        className="p-2.5 rounded-xl bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                                        title="Edit Agent"
                                    >
                                        <Edit3 size={18} />
                                    </a>
                                    <button
                                        onClick={() => deleteAgent(agent.id)}
                                        className="p-2.5 rounded-xl text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                                        title="Delete Agent"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
