
import React, { useState, useEffect } from 'react';
import { X, Search, Wrench, Book, Plus, Trash2, RefreshCw, Server, Database, Network, Code } from 'lucide-react';
import { api } from '@/lib/api';
import McpServerManager from './McpServerManager';
import MemoryManager from '../memory/MemoryManager';

interface Tool {
    id: string;
    type: string;
    name: string;
    description: string;
    parameters: string;
    referenceId?: string;
}

interface ToolManagerProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function ToolManager({ isOpen, onClose }: ToolManagerProps) {
    const [tools, setTools] = useState<Tool[]>([]);
    const [selectedTool, setSelectedTool] = useState<Tool | null>(null);
    const [loading, setLoading] = useState(false);
    const [syncing, setSyncing] = useState(false);
    const [showMcpManager, setShowMcpManager] = useState(false);
    const [showMemoryManager, setShowMemoryManager] = useState(false);

    // Create Tool State

    // Create Tool State
    const [isCreating, setIsCreating] = useState(false);
    const [newTool, setNewTool] = useState<Partial<Tool>>({
        type: 'custom',
        name: '',
        description: '',
        parameters: '{}'
    });

    useEffect(() => {
        if (isOpen) {
            loadTools();
        }
    }, [isOpen]);

    const loadTools = async () => {
        setLoading(true);
        try {
            const data = await api.get('/api/tools');
            setTools(data);
        } catch (error) {
            console.error("Failed to load tools", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSyncWorkflows = async () => {
        setSyncing(true);
        try {
            await api.post('/api/tools/sync-workflows', {});
            await loadTools();
        } catch (error) {
            console.error("Failed to sync workflows", error);
        } finally {
            setSyncing(false);
        }
    };

    const handleSyncKBs = async () => {
        setSyncing(true);
        try {
            await api.post('/api/knowledge-bases/sync-tools', {});
            await loadTools();
        } catch (error) {
            console.error("Failed to sync KBs", error);
        } finally {
            setSyncing(false);
        }
    };

    const handleCreateTool = async () => {
        if (!newTool.name) return;
        try {
            const created = await api.post('/api/tools', newTool);
            setTools([...tools, created]);
            setIsCreating(false);
            setNewTool({ type: 'custom', name: '', description: '', parameters: '{}' });
            setSelectedTool(created);
        } catch (error) {
            console.error("Failed to create tool", error);
        }
    };

    const handleDeleteTool = async (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (!confirm("Are you sure you want to delete this tool?")) return;
        try {
            await api.delete(`/ api / tools / ${id} `);
            setTools(tools.filter(t => t.id !== id));
            if (selectedTool?.id === id) setSelectedTool(null);
        } catch (error) {
            console.error("Failed to delete tool", error);
        }
    };

    const getIcon = (type: string) => {
        switch (type) {
            case 'workflow': return <Network className="w-4 h-4 text-purple-500" />;
            case 'knowledge_base': return <Database className="w-4 h-4 text-blue-500" />;
            case 'mcp': return <Code className="w-4 h-4 text-green-500" />;
            default: return <Wrench className="w-4 h-4 text-slate-500" />;
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-xl shadow-2xl w-[900px] h-[600px] flex overflow-hidden animate-in zoom-in-95 duration-200">

                {/* Sidebar */}
                <div className="w-72 bg-slate-50 border-r border-slate-200 flex flex-col">
                    <div className="p-4 border-b border-slate-200">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="font-bold text-slate-700 flex items-center gap-2">
                                <Wrench className="w-4 h-4 text-slate-600" />
                                Tool Manager
                            </h2>
                            <button
                                onClick={() => setIsCreating(true)}
                                className="p-1 hover:bg-slate-200 rounded text-slate-600"
                                title="Create Custom Tool"
                            >
                                <Plus className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="flex gap-2">
                            <button
                                onClick={handleSyncWorkflows}
                                disabled={syncing}
                                className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 bg-white border border-slate-200 rounded text-xs font-medium text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-colors"
                                title="Sync Workflows as Tools"
                            >
                                <RefreshCw className={`w - 3 h - 3 ${syncing ? 'animate-spin' : ''} `} />
                                Sync Flows
                            </button>
                            <button
                                onClick={handleSyncKBs}
                                disabled={syncing}
                                className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 bg-white border border-slate-200 rounded text-xs font-medium text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-colors"
                                title="Sync Knowledge Bases as Tools"
                            >
                                <RefreshCw className={`w - 3 h - 3 ${syncing ? 'animate-spin' : ''} `} />
                                Sync KBs
                            </button>
                        </div>

                        <div className="mt-4 pt-4 border-t border-slate-200">
                            <button
                                onClick={() => setShowMcpManager(true)}
                                className="w-full flex items-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-sm font-medium text-slate-700 transition-colors"
                            >
                                <Server className="w-4 h-4 text-blue-500" />
                                Manage MCP Servers
                            </button>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-2 space-y-1">
                        {tools.map(tool => (
                            <div
                                key={tool.id}
                                onClick={() => { setIsCreating(false); setSelectedTool(tool); }}
                                className={`
                                    group flex items - center justify - between p - 3 rounded - lg cursor - pointer transition - all
                                    ${selectedTool?.id === tool.id ? 'bg-white border-slate-300 shadow-sm ring-1 ring-slate-200' : 'hover:bg-slate-100 border border-transparent'}
`}
                            >
                                <div className="flex items-center gap-3 overflow-hidden">
                                    <div className="shrink-0">{getIcon(tool.type)}</div>
                                    <div className="overflow-hidden">
                                        <div className="font-medium text-sm text-slate-700 truncate">{tool.name}</div>
                                        <div className="text-xs text-slate-400 truncate capitalize">{tool.type}</div>
                                    </div>
                                </div>
                                <button
                                    onClick={(e) => handleDeleteTool(tool.id, e)}
                                    className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-red-500 transition-opacity"
                                >
                                    <Trash2 className="w-3 h-3" />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Main Area */}
                <div className="flex-1 flex flex-col bg-white">
                    {showMcpManager ? (
                        <div className="h-full flex flex-col">
                            <div className="p-4 border-b border-slate-100 flex justify-end">
                                <button onClick={() => { setShowMcpManager(false); loadTools(); }} className="p-2 hover:bg-slate-100 rounded-lg text-slate-400">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                            <div className="flex-1 overflow-hidden">
                                <McpServerManager />
                            </div>
                        </div>
                    ) : (
                        <>
                            <div className="p-4 border-b border-slate-100 flex justify-end">
                                <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg text-slate-400">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            <div className="flex-1 overflow-y-auto p-8">
                                {isCreating ? (
                                    <div className="max-w-2xl mx-auto">
                                        <h3 className="text-lg font-bold text-slate-800 mb-6">Create Custom Tool</h3>
                                        <div className="space-y-4">
                                            <div>
                                                <label className="block text-sm font-medium text-slate-700 mb-1">Name</label>
                                                <input
                                                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                    value={newTool.name}
                                                    onChange={e => setNewTool({ ...newTool, name: e.target.value })}
                                                    placeholder="e.g. Weather API"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                                                <textarea
                                                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 h-24"
                                                    value={newTool.description}
                                                    onChange={e => setNewTool({ ...newTool, description: e.target.value })}
                                                    placeholder="Describe what this tool does..."
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-slate-700 mb-1">Parameters (JSON)</label>
                                                <textarea
                                                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 h-48 font-mono text-sm"
                                                    value={newTool.parameters}
                                                    onChange={e => setNewTool({ ...newTool, parameters: e.target.value })}
                                                    placeholder="{}"
                                                />
                                            </div>
                                            <div className="flex justify-end gap-3 pt-4">
                                                <button
                                                    onClick={() => setIsCreating(false)}
                                                    className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg"
                                                >
                                                    Cancel
                                                </button>
                                                <button
                                                    onClick={handleCreateTool}
                                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                                                >
                                                    Create Tool
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ) : selectedTool ? (
                                    <div className="max-w-2xl mx-auto">
                                        <div className="flex items-center gap-3 mb-6">
                                            <div className="p-3 bg-slate-100 rounded-xl">
                                                {getIcon(selectedTool.type)}
                                            </div>
                                            <div>
                                                <h3 className="text-xl font-bold text-slate-800">{selectedTool.name}</h3>
                                                <div className="flex items-center gap-2 text-sm text-slate-500">
                                                    <span className="capitalize px-2 py-0.5 bg-slate-100 rounded-full text-xs font-medium">
                                                        {selectedTool.type.replace('_', ' ')}
                                                    </span>
                                                    {selectedTool.referenceId && <span className="font-mono text-xs opacity-50">ID: {selectedTool.referenceId}</span>}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-6">
                                            <div>
                                                <h4 className="text-sm font-bold text-slate-700 mb-2">Description</h4>
                                                <div className="p-4 bg-slate-50 rounded-lg text-slate-600 text-sm leading-relaxed whitespace-pre-wrap">
                                                    {selectedTool.description || 'No description provided.'}
                                                </div>
                                            </div>

                                            <div>
                                                <h4 className="text-sm font-bold text-slate-700 mb-2">Parameters Schema</h4>
                                                <div className="p-4 bg-slate-900 rounded-lg overflow-x-auto">
                                                    <pre className="text-xs font-mono text-green-400">
                                                        {selectedTool.parameters ? JSON.stringify(JSON.parse(selectedTool.parameters), null, 2) : '{}'}
                                                    </pre>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex-1 flex flex-col items-center justify-center text-slate-400 h-full">
                                        <Wrench className="w-16 h-16 mb-4 opacity-20" />
                                        <p>Select a tool to view details</p>
                                    </div>
                                )}

                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
