"use client";

import { useState, useEffect } from "react";
import { Trash2, Plus, Play, Clock, Edit3, ArrowRight } from "lucide-react";

interface Workflow {
    id: string;
    name: string;
    description: string;
    steps: any[];
}

import { api } from "@/lib/api";

export default function WorkflowsPage() {
    const [workflows, setWorkflows] = useState<Workflow[]>([]);
    const [newWorkflowName, setNewWorkflowName] = useState("");
    const [loading, setLoading] = useState(false);

    const [executionResult, setExecutionResult] = useState<any>(null);

    useEffect(() => {
        fetchWorkflows();
    }, []);

    const fetchWorkflows = async () => {
        try {
            const data = await api.get("/api/workflows");
            setWorkflows(data);
        } catch (error) {
            console.error("Failed to fetch workflows", error);
        }
    };

    const createWorkflow = async () => {
        if (!newWorkflowName.trim()) return;
        setLoading(true);
        try {
            // Create a default LLM step for demonstration
            const defaultStep = {
                type: "LLM",
                config: "Tell me a joke about programming."
            };

            const newWorkflow = await api.post("/api/workflows", {
                name: newWorkflowName,
                description: "Created via UI",
                steps: [defaultStep],
            });
            setWorkflows([...workflows, newWorkflow]);
            setNewWorkflowName("");
        } catch (error) {
            console.error("Failed to create workflow", error);
        } finally {
            setLoading(false);
        }
    };

    const executeWorkflow = async (id: string) => {
        setExecutionResult(null);
        try {
            const result = await api.post(`/api/workflows/${id}/execute`, {});
            setExecutionResult(result);
        } catch (error) {
            console.error("Failed to execute workflow", error);
            setExecutionResult({ error: "Execution failed" });
        }
    };

    const [history, setHistory] = useState<any[]>([]);
    const [showHistory, setShowHistory] = useState<string | null>(null); // Workflow ID to show history for

    const fetchHistory = async (id: string) => {
        try {
            const data = await api.get(`/api/workflows/${id}/history`);
            setHistory(data);
            setShowHistory(id);
        } catch (error) {
            console.error("Failed to fetch history", error);
        }
    };

    const deleteWorkflow = async (id: string) => {
        if (!confirm("Are you sure you want to delete this workflow? This action cannot be undone.")) {
            return;
        }
        try {
            await api.delete(`/api/workflows/${id}`);
            setWorkflows(workflows.filter(w => w.id !== id));
        } catch (error) {
            console.error("Failed to delete workflow", error);
            alert("Failed to delete workflow");
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 font-sans p-8 relative overflow-hidden">
            {/* Dynamic Background */}
            <div className="absolute inset-0 bg-grid-pattern opacity-[0.4] pointer-events-none" />

            <header className="flex justify-between items-center mb-12 relative z-10">
                <div>
                    <h1 className="text-4xl font-bold text-slate-900 tracking-tight">Workflows</h1>
                    <p className="text-slate-500 mt-2">Manage and orchestrate your AI agents.</p>
                </div>
                <a href="/" className="text-slate-500 hover:text-indigo-600 transition-colors font-medium">Back to Home</a>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 relative z-10">
                {/* Create New Workflow Panel */}
                <div className="lg:col-span-4">
                    <div className="glass-card p-8 rounded-3xl sticky top-8">
                        <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center mb-6 text-indigo-600">
                            <Plus size={24} />
                        </div>
                        <h2 className="text-xl font-bold mb-2 text-slate-900">Create New Workflow</h2>
                        <p className="text-slate-500 text-sm mb-6">Start building a new automation sequence.</p>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Workflow Name</label>
                                <input
                                    type="text"
                                    value={newWorkflowName}
                                    onChange={(e) => setNewWorkflowName(e.target.value)}
                                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-800 placeholder-slate-400"
                                    placeholder="e.g., Content Generator"
                                />
                            </div>
                            <button
                                onClick={createWorkflow}
                                disabled={loading}
                                className="w-full btn-primary py-3.5 rounded-xl font-semibold transition-all disabled:opacity-50 shadow-lg shadow-indigo-500/20"
                            >
                                {loading ? "Creating..." : "Create Workflow"}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Workflow List & Results */}
                <div className="lg:col-span-8 space-y-8">
                    <div className="grid grid-cols-1 gap-4">
                        {workflows.length === 0 ? (
                            <div className="text-slate-400 italic text-center py-12 border-2 border-dashed border-slate-200 rounded-3xl">
                                No workflows found. Create one to get started.
                            </div>
                        ) : (
                            workflows.map((wf) => (
                                <div key={wf.id} className="glass-card p-6 rounded-2xl hover:shadow-md transition-all flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 group border border-white/50">
                                    <div className="flex-1">
                                        <h3 className="text-lg font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">{wf.name}</h3>
                                        <p className="text-sm text-slate-500 mt-1">{wf.description}</p>
                                        <div className="mt-3 flex items-center gap-2">
                                            <span className="px-2 py-1 rounded-md bg-slate-100 text-slate-500 text-[10px] font-mono border border-slate-200">
                                                ID: {wf.id.substring(0, 8)}...
                                            </span>
                                            <span className="px-2 py-1 rounded-md bg-indigo-50 text-indigo-600 text-[10px] font-medium border border-indigo-100">
                                                {wf.steps?.length || 0} Steps
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 w-full sm:w-auto">
                                        <button
                                            onClick={() => executeWorkflow(wf.id)}
                                            className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 hover:bg-emerald-100 hover:text-emerald-700 transition-colors"
                                            title="Run Workflow"
                                        >
                                            <Play size={18} />
                                        </button>
                                        <a
                                            href={`/workflows/${wf.id}`}
                                            className="p-2.5 rounded-xl bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                                            title="Edit Workflow"
                                        >
                                            <Edit3 size={18} />
                                        </a>
                                        <button
                                            onClick={() => fetchHistory(wf.id)}
                                            className="p-2.5 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 hover:text-blue-700 transition-colors"
                                            title="View History"
                                        >
                                            <Clock size={18} />
                                        </button>
                                        <div className="w-px h-8 bg-slate-200 mx-1"></div>
                                        <button
                                            onClick={() => deleteWorkflow(wf.id)}
                                            className="p-2.5 rounded-xl text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                                            title="Delete Workflow"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {/* Execution Result Display */}
                    {executionResult && (
                        <div className="glass-card p-6 rounded-2xl animate-fade-in border border-emerald-500/20 bg-emerald-50/50">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-semibold text-emerald-700 flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                                    Latest Execution Result
                                </h3>
                                <button onClick={() => setExecutionResult(null)} className="text-slate-400 hover:text-slate-600">✕</button>
                            </div>
                            <div className="bg-slate-900 p-4 rounded-xl font-mono text-sm text-slate-200 whitespace-pre-wrap overflow-x-auto shadow-inner border border-slate-800">
                                {JSON.stringify(executionResult, null, 2)}
                            </div>
                        </div>
                    )}

                    {/* History Display */}
                    {showHistory && (
                        <div className="glass-card p-6 rounded-2xl animate-fade-in border border-blue-500/20 bg-blue-50/50">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-semibold text-blue-700 flex items-center gap-2">
                                    <Clock size={18} />
                                    Execution History
                                </h3>
                                <button onClick={() => setShowHistory(null)} className="text-slate-400 hover:text-slate-600">✕</button>
                            </div>
                            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                                {history.length === 0 ? (
                                    <div className="text-slate-500 text-center py-8">No history found.</div>
                                ) : (
                                    history.map((run: any) => (
                                        <div key={run.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                                            <div className="flex justify-between mb-3 items-center">
                                                <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${run.status === 'SUCCESS' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                                                    {run.status}
                                                </span>
                                                <span className="text-xs text-slate-400 font-medium">{new Date(run.startTime).toLocaleString()}</span>
                                            </div>
                                            <pre className="text-xs text-slate-600 whitespace-pre-wrap bg-slate-50 p-3 rounded-lg border border-slate-100 font-mono">
                                                {run.executionLog}
                                            </pre>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
