import React, { useState, useEffect } from 'react';
import { Plus, Trash2, RefreshCw, Server, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { api } from '@/lib/api';

interface McpServer {
    id: string;
    name: string;
    baseUrl: string;
    status: 'CONNECTED' | 'DISCONNECTED' | 'ERROR';
    lastSyncedAt?: string;
}

interface McpServerManagerProps {
    onClose?: () => void;
}

export default function McpServerManager({ onClose }: McpServerManagerProps) {
    const [servers, setServers] = useState<McpServer[]>([]);
    const [loading, setLoading] = useState(false);
    const [syncingId, setSyncingId] = useState<string | null>(null);

    const [newServer, setNewServer] = useState({ name: '', baseUrl: '' });
    const [isCreating, setIsCreating] = useState(false);

    useEffect(() => {
        loadServers();
    }, []);

    const loadServers = async () => {
        setLoading(true);
        try {
            const data = await api.get('/api/mcp/servers');
            setServers(data);
        } catch (error) {
            console.error("Failed to load servers", error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddServer = async () => {
        if (!newServer.name || !newServer.baseUrl) return;
        try {
            const created = await api.post('/api/mcp/servers', newServer);
            setServers([...servers, created]);
            setNewServer({ name: '', baseUrl: '' });
            setIsCreating(false);
        } catch (error) {
            console.error("Failed to add server", error);
            alert("Failed to connect to server");
        }
    };

    const handleDeleteServer = async (id: string) => {
        if (!confirm("Are you sure?")) return;
        try {
            await api.delete(`/api/mcp/servers/${id}`);
            setServers(servers.filter(s => s.id !== id));
        } catch (error) {
            console.error("Failed to delete server", error);
        }
    };

    const handleSyncServer = async (id: string) => {
        setSyncingId(id);
        try {
            await api.post(`/api/mcp/servers/${id}/sync`, {});
            await loadServers(); // Refresh status
            alert("Synced successfully!");
        } catch (error) {
            console.error("Failed to sync server", error);
            alert("Failed to sync server");
        } finally {
            setSyncingId(null);
        }
    };

    return (
        <div className="h-full flex flex-col bg-white">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center">
                <h3 className="font-bold text-slate-700 flex items-center gap-2">
                    <Server className="w-4 h-4 text-blue-500" />
                    MCP Servers
                </h3>
                <button
                    onClick={() => setIsCreating(true)}
                    className="flex items-center gap-1 px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-medium hover:bg-blue-700 transition-colors"
                >
                    <Plus className="w-3 h-3" />
                    Add Server
                </button>
            </div>

            {isCreating && (
                <div className="p-4 bg-slate-50 border-b border-slate-100 animate-in slide-in-from-top-2">
                    <div className="space-y-3">
                        <input
                            placeholder="Server Name (e.g. Local Dev)"
                            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={newServer.name}
                            onChange={e => setNewServer({ ...newServer, name: e.target.value })}
                        />
                        <input
                            placeholder="Server URL (e.g. http://localhost:8080/sse)"
                            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={newServer.baseUrl}
                            onChange={e => setNewServer({ ...newServer, baseUrl: e.target.value })}
                        />
                        <div className="flex justify-end gap-2">
                            <button
                                onClick={() => setIsCreating(false)}
                                className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-200 rounded-lg"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleAddServer}
                                className="px-3 py-1.5 text-xs font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                            >
                                Connect
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {loading ? (
                    <div className="flex justify-center p-4">
                        <Loader2 className="w-6 h-6 animate-spin text-slate-300" />
                    </div>
                ) : servers.length === 0 ? (
                    <div className="text-center text-slate-400 py-8 text-sm">
                        No servers connected.
                    </div>
                ) : (
                    servers.map(server => (
                        <div key={server.id} className="border border-slate-200 rounded-lg p-3 hover:shadow-sm transition-shadow">
                            <div className="flex justify-between items-start mb-2">
                                <div>
                                    <h4 className="font-medium text-slate-700 text-sm">{server.name}</h4>
                                    <p className="text-xs text-slate-400 font-mono">{server.baseUrl}</p>
                                </div>
                                <div className={`flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${server.status === 'CONNECTED' ? 'bg-green-100 text-green-700' :
                                    server.status === 'ERROR' ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600'
                                    }`}>
                                    {server.status === 'CONNECTED' ? <CheckCircle className="w-3 h-3" /> :
                                        server.status === 'ERROR' ? <XCircle className="w-3 h-3" /> : <div className="w-2 h-2 rounded-full bg-slate-400" />}
                                    {server.status}
                                </div>
                            </div>
                            <div className="flex justify-between items-center pt-2 border-t border-slate-50 mt-2">
                                <span className="text-[10px] text-slate-400">
                                    Last synced: {server.lastSyncedAt ? new Date(server.lastSyncedAt).toLocaleString() : 'Never'}
                                </span>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => handleSyncServer(server.id)}
                                        disabled={syncingId === server.id}
                                        className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                                        title="Sync Tools"
                                    >
                                        <RefreshCw className={`w-3.5 h-3.5 ${syncingId === server.id ? 'animate-spin' : ''}`} />
                                    </button>
                                    <button
                                        onClick={() => handleDeleteServer(server.id)}
                                        className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                        title="Disconnect"
                                    >
                                        <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
