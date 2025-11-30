"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { Trash2, Plus, RefreshCw, Server, Wrench, Loader2 } from "lucide-react";

interface Tool {
    id: string;
    name: string;
    description: string;
    type: string;
    parameters: string;
}

interface McpServer {
    id: string;
    name: string;
    type: string; // 'stdio' or 'sse'
    config: string;
    status?: string;
}

export default function ToolsManager() {
    const [activeTab, setActiveTab] = useState<'tools' | 'servers'>('tools');
    const [tools, setTools] = useState<Tool[]>([]);
    const [servers, setServers] = useState<McpServer[]>([]);
    const [loading, setLoading] = useState(false);
    const [syncing, setSyncing] = useState(false);

    // New Server Form
    const [showNewServerForm, setShowNewServerForm] = useState(false);
    const [newServerName, setNewServerName] = useState("");
    const [newServerType, setNewServerType] = useState("stdio");
    const [newServerConfig, setNewServerConfig] = useState("");

    useEffect(() => {
        if (activeTab === 'tools') {
            fetchTools();
        } else {
            fetchServers();
        }
    }, [activeTab]);

    const fetchTools = async () => {
        setLoading(true);
        try {
            const data = await api.get("/api/tools");
            setTools(data);
        } catch (error) {
            console.error("Failed to fetch tools", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchServers = async () => {
        setLoading(true);
        try {
            const data = await api.get("/api/mcp/servers");
            setServers(data);
        } catch (error) {
            console.error("Failed to fetch servers", error);
        } finally {
            setLoading(false);
        }
    };

    const syncWorkflows = async () => {
        setSyncing(true);
        try {
            await api.post("/api/tools/sync-workflows", {});
            await fetchTools();
            alert("Workflows synced as tools!");
        } catch (error) {
            console.error("Failed to sync workflows", error);
            alert("Failed to sync workflows");
        } finally {
            setSyncing(false);
        }
    };

    const createServer = async () => {
        if (!newServerName.trim() || !newServerConfig.trim()) return;
        setLoading(true);
        try {
            await api.post("/api/mcp/servers", {
                name: newServerName,
                type: newServerType,
                config: newServerConfig
            });
            setNewServerName("");
            setNewServerConfig("");
            setShowNewServerForm(false);
            fetchServers();
        } catch (error) {
            console.error("Failed to create server", error);
            alert("Failed to create server");
        } finally {
            setLoading(false);
        }
    };

    const deleteServer = async (id: string) => {
        if (!confirm("Delete this MCP server? This will also remove its tools.")) return;
        try {
            await api.delete(`/api/mcp/servers/${id}`);
            setServers(servers.filter(s => s.id !== id));
        } catch (error) {
            console.error("Failed to delete server", error);
        }
    };

    const syncServer = async (id: string) => {
        setSyncing(true);
        try {
            await api.post(`/api/mcp/servers/${id}/sync`, {});
            alert("Server synced successfully!");
        } catch (error) {
            console.error("Failed to sync server", error);
            alert("Failed to sync server");
        } finally {
            setSyncing(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 font-sans p-8 relative overflow-hidden">
            <div className="absolute inset-0 bg-grid-pattern opacity-[0.4] pointer-events-none" />

            <header className="flex justify-between items-center mb-12 relative z-10">
                <div>
                    <h1 className="text-4xl font-bold text-slate-900 tracking-tight">Tools & MCP</h1>
                    <p className="text-slate-500 mt-2">Manage Model Context Protocol servers and available tools.</p>
                </div>
                <a href="/" className="text-slate-500 hover:text-indigo-600 transition-colors font-medium">Back to Home</a>
            </header>

            <div className="max-w-6xl mx-auto relative z-10">
                {/* Tabs */}
                <div className="flex space-x-6 mb-8 border-b border-slate-200">
                    <button
                        onClick={() => setActiveTab('tools')}
                        className={`pb-4 px-2 font-semibold flex items-center gap-2 transition-all ${activeTab === 'tools'
                            ? 'text-indigo-600 border-b-2 border-indigo-600'
                            : 'text-slate-500 hover:text-slate-700'
                            }`}
                    >
                        <Wrench size={20} />
                        Available Tools
                    </button>
                    <button
                        onClick={() => setActiveTab('servers')}
                        className={`pb-4 px-2 font-semibold flex items-center gap-2 transition-all ${activeTab === 'servers'
                            ? 'text-indigo-600 border-b-2 border-indigo-600'
                            : 'text-slate-500 hover:text-slate-700'
                            }`}
                    >
                        <Server size={20} />
                        MCP Servers
                    </button>
                </div>

                {activeTab === 'tools' ? (
                    <div className="space-y-6">
                        <div className="flex justify-end">
                            <button
                                onClick={syncWorkflows}
                                disabled={syncing}
                                className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 text-slate-700 font-medium transition-colors shadow-sm"
                            >
                                <RefreshCw size={18} className={syncing ? "animate-spin" : ""} />
                                Sync Workflows as Tools
                            </button>
                        </div>

                        {loading ? (
                            <div className="text-center py-12 text-slate-400">
                                <Loader2 className="animate-spin mx-auto mb-2" size={32} />
                                Loading tools...
                            </div>
                        ) : tools.length === 0 ? (
                            <div className="text-center py-12 text-slate-400 bg-white/50 rounded-3xl border border-dashed border-slate-200">
                                <Wrench className="mx-auto mb-3 text-slate-300" size={48} />
                                <p className="text-slate-500 font-medium">No tools available</p>
                                <p className="text-sm mt-2 text-slate-400">Connect an MCP server or create workflows to generate tools.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {tools.map((tool) => (
                                    <div key={tool.id} className="glass-card p-6 rounded-2xl hover:shadow-md transition-all border border-white/50 flex flex-col">
                                        <div className="flex justify-between items-start mb-3">
                                            <div className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-600 text-xs font-bold uppercase tracking-wide">
                                                {tool.type}
                                            </div>
                                        </div>
                                        <h3 className="text-lg font-bold text-slate-800 mb-2">{tool.name}</h3>
                                        <p className="text-sm text-slate-500 mb-4 flex-1">{tool.description}</p>
                                        <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                                            <div className="text-xs font-mono text-slate-400 mb-1">Parameters</div>
                                            <pre className="text-xs text-slate-600 overflow-x-auto custom-scrollbar">
                                                {(tool.parameters || "").substring(0, 100)}...
                                            </pre>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="space-y-6">
                        <div className="flex justify-end">
                            <button
                                onClick={() => setShowNewServerForm(!showNewServerForm)}
                                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium transition-colors shadow-lg shadow-indigo-600/20"
                            >
                                <Plus size={20} />
                                Add MCP Server
                            </button>
                        </div>

                        {showNewServerForm && (
                            <div className="glass-card p-6 rounded-2xl border border-indigo-100 bg-indigo-50/30">
                                <h3 className="text-lg font-bold text-slate-800 mb-4">Add New MCP Server</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Name</label>
                                        <input
                                            type="text"
                                            value={newServerName}
                                            onChange={(e) => setNewServerName(e.target.value)}
                                            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                                            placeholder="e.g., Local Filesystem"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Type</label>
                                        <select
                                            value={newServerType}
                                            onChange={(e) => setNewServerType(e.target.value)}
                                            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                                        >
                                            <option value="stdio">STDIO (Command)</option>
                                            <option value="sse">SSE (URL)</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="mb-4">
                                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Configuration (JSON)</label>
                                    <textarea
                                        value={newServerConfig}
                                        onChange={(e) => setNewServerConfig(e.target.value)}
                                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 font-mono text-sm"
                                        rows={4}
                                        placeholder='{"command": "npx", "args": ["-y", "@modelcontextprotocol/server-filesystem", "/Users/me/files"]}'
                                    />
                                </div>
                                <div className="flex justify-end gap-3">
                                    <button
                                        onClick={() => setShowNewServerForm(false)}
                                        className="px-4 py-2 text-slate-500 hover:text-slate-700 font-medium"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={createServer}
                                        disabled={loading}
                                        className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium transition-colors shadow-md"
                                    >
                                        {loading ? "Adding..." : "Add Server"}
                                    </button>
                                </div>
                            </div>
                        )}

                        {loading ? (
                            <div className="text-center py-12 text-slate-400">
                                <Loader2 className="animate-spin mx-auto mb-2" size={32} />
                                Loading servers...
                            </div>
                        ) : servers.length === 0 ? (
                            <div className="text-center py-12 text-slate-400 bg-white/50 rounded-3xl border border-dashed border-slate-200">
                                <Server className="mx-auto mb-3 text-slate-300" size={48} />
                                <p className="text-slate-500 font-medium">No MCP servers configured</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {servers.map((server) => (
                                    <div key={server.id} className="glass-card p-6 rounded-2xl hover:shadow-md transition-all border border-white/50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                                        <div>
                                            <div className="flex items-center gap-3 mb-1">
                                                <h3 className="text-lg font-bold text-slate-800">{server.name}</h3>
                                                <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-500 text-xs font-mono border border-slate-200">
                                                    {server.type}
                                                </span>
                                            </div>
                                            <div className="text-xs text-slate-500 font-mono bg-slate-50 px-2 py-1 rounded border border-slate-100 inline-block max-w-md truncate">
                                                {server.config}
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => syncServer(server.id)}
                                                disabled={syncing}
                                                className="p-2.5 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 hover:text-blue-700 transition-colors"
                                                title="Sync Tools"
                                            >
                                                <RefreshCw size={18} className={syncing ? "animate-spin" : ""} />
                                            </button>
                                            <button
                                                onClick={() => deleteServer(server.id)}
                                                className="p-2.5 rounded-xl text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                                                title="Delete Server"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
