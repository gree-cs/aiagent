import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, Bot, Save, Wrench, Database, Check } from 'lucide-react';
import { api } from '@/lib/api';

interface AgentProfile {
    id: string;
    name: string;
    description: string;
    systemPrompt: string;
    toolIds: string[];
    kbIds: string[];
}

interface Tool {
    id: string;
    name: string;
    type: string;
}

interface KnowledgeBase {
    id: string;
    name: string;
}

interface AgentManagerProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function AgentManager({ isOpen, onClose }: AgentManagerProps) {
    const [agents, setAgents] = useState<AgentProfile[]>([]);
    const [selectedAgent, setSelectedAgent] = useState<AgentProfile | null>(null);
    const [loading, setLoading] = useState(false);

    // Available Resources
    const [availableTools, setAvailableTools] = useState<Tool[]>([]);
    const [availableKbs, setAvailableKbs] = useState<KnowledgeBase[]>([]);

    // Edit State
    const [isEditing, setIsEditing] = useState(false);
    const [editForm, setEditForm] = useState<Partial<AgentProfile>>({});

    useEffect(() => {
        if (isOpen) {
            loadAgents();
            loadResources();
        }
    }, [isOpen]);

    const loadAgents = async () => {
        setLoading(true);
        try {
            const data = await api.get('/api/agent-profiles');
            if (Array.isArray(data)) {
                setAgents(data);
            } else {
                setAgents([]);
            }
        } catch (error) {
            console.error("Failed to load agents", error);
            setAgents([]);
        } finally {
            setLoading(false);
        }
    };

    const loadResources = async () => {
        try {
            const [tools, kbs] = await Promise.all([
                api.get('/api/tools'),
                api.get('/api/knowledge-bases')
            ]);
            setAvailableTools(tools);
            setAvailableKbs(kbs);
        } catch (error) {
            console.error("Failed to load resources", error);
        }
    };

    const handleCreateAgent = () => {
        const newAgent: Partial<AgentProfile> = {
            name: 'New Agent',
            description: '',
            systemPrompt: 'You are a helpful AI assistant.',
            toolIds: [],
            kbIds: []
        };
        setEditForm(newAgent);
        setSelectedAgent(null);
        setIsEditing(true);
    };

    const handleSelectAgent = (agent: AgentProfile) => {
        setSelectedAgent(agent);
        setEditForm(agent);
        setIsEditing(true); // Auto-enter edit mode for simplicity
    };

    const handleSave = async () => {
        if (!editForm.name) return;
        try {
            let saved: AgentProfile;
            if (selectedAgent && selectedAgent.id) {
                saved = await api.put(`/api/agent-profiles/${selectedAgent.id}`, editForm);
                setAgents(agents.map(a => a.id === saved.id ? saved : a));
            } else {
                saved = await api.post('/api/agent-profiles', editForm);
                setAgents([...agents, saved]);
            }
            setSelectedAgent(saved);
            setEditForm(saved);
            // setIsEditing(false); // Keep editing
        } catch (error) {
            console.error("Failed to save agent", error);
        }
    };

    const handleDelete = async (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (!confirm("Delete this agent?")) return;
        try {
            await api.delete(`/api/agent-profiles/${id}`);
            setAgents(agents.filter(a => a.id !== id));
            if (selectedAgent?.id === id) {
                setSelectedAgent(null);
                setIsEditing(false);
            }
        } catch (error) {
            console.error("Failed to delete agent", error);
        }
    };

    const toggleTool = (toolId: string) => {
        const current = editForm.toolIds || [];
        const updated = current.includes(toolId)
            ? current.filter(id => id !== toolId)
            : [...current, toolId];
        setEditForm({ ...editForm, toolIds: updated });
    };

    const toggleKb = (kbId: string) => {
        const current = editForm.kbIds || [];
        const updated = current.includes(kbId)
            ? current.filter(id => id !== kbId)
            : [...current, kbId];
        setEditForm({ ...editForm, kbIds: updated });
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-xl shadow-2xl w-[1000px] h-[700px] flex overflow-hidden animate-in zoom-in-95 duration-200">

                {/* Sidebar */}
                <div className="w-64 bg-slate-50 border-r border-slate-200 flex flex-col">
                    <div className="p-4 border-b border-slate-200 flex items-center justify-between">
                        <h2 className="font-bold text-slate-700 flex items-center gap-2">
                            <Bot className="w-5 h-5 text-indigo-600" />
                            Agents
                        </h2>
                        <button
                            onClick={handleCreateAgent}
                            className="p-1 hover:bg-indigo-100 text-indigo-600 rounded"
                            title="Create New Agent"
                        >
                            <Plus className="w-4 h-4" />
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-2 space-y-1">
                        {agents.map(agent => (
                            <div
                                key={agent.id}
                                onClick={() => handleSelectAgent(agent)}
                                className={`
                                    group flex items-center justify-between p-3 rounded-lg cursor-pointer transition-all
                                    ${selectedAgent?.id === agent.id ? 'bg-indigo-50 border-indigo-200 shadow-sm' : 'hover:bg-slate-100 border border-transparent'}
                                `}
                            >
                                <div className="overflow-hidden">
                                    <div className="font-medium text-sm text-slate-700 truncate">{agent.name}</div>
                                    <div className="text-xs text-slate-400 truncate">{agent.description || 'No description'}</div>
                                </div>
                                <button
                                    onClick={(e) => handleDelete(agent.id, e)}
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
                    {isEditing ? (
                        <>
                            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                                <div className="flex-1 mr-4">
                                    <input
                                        className="text-xl font-bold text-slate-800 bg-transparent border-none focus:outline-none w-full placeholder-slate-400"
                                        value={editForm.name || ''}
                                        onChange={e => setEditForm({ ...editForm, name: e.target.value })}
                                        placeholder="Agent Name"
                                    />
                                    <input
                                        className="text-sm text-slate-500 bg-transparent border-none focus:outline-none w-full mt-1 placeholder-slate-400"
                                        value={editForm.description || ''}
                                        onChange={e => setEditForm({ ...editForm, description: e.target.value })}
                                        placeholder="Short description..."
                                    />
                                </div>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={handleSave}
                                        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
                                    >
                                        <Save className="w-4 h-4" />
                                        Save Agent
                                    </button>
                                    <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg text-slate-400">
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>

                            <div className="flex-1 overflow-y-auto p-6 space-y-8">
                                {/* System Prompt */}
                                <div>
                                    <h3 className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
                                        <Bot className="w-4 h-4 text-slate-400" />
                                        System Prompt / Persona
                                    </h3>
                                    <div className="relative">
                                        <textarea
                                            className="w-full h-40 p-4 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm leading-relaxed resize-none bg-slate-50"
                                            value={editForm.systemPrompt || ''}
                                            onChange={e => setEditForm({ ...editForm, systemPrompt: e.target.value })}
                                            placeholder="Define who this agent is and how it should behave..."
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-8">
                                    {/* Tools Selection */}
                                    <div>
                                        <h3 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
                                            <Wrench className="w-4 h-4 text-orange-500" />
                                            Attached Tools
                                            <span className="text-xs font-normal text-slate-400 ml-auto">
                                                {editForm.toolIds?.length || 0} selected
                                            </span>
                                        </h3>
                                        <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50 h-64 overflow-y-auto">
                                            {availableTools.map(tool => {
                                                const isSelected = editForm.toolIds?.includes(tool.id);
                                                return (
                                                    <div
                                                        key={tool.id}
                                                        onClick={() => toggleTool(tool.id)}
                                                        className={`
                                                            flex items-center justify-between p-3 border-b border-slate-100 cursor-pointer transition-colors
                                                            ${isSelected ? 'bg-orange-50' : 'hover:bg-white'}
                                                        `}
                                                    >
                                                        <div className="flex items-center gap-3 overflow-hidden">
                                                            <div className={`w-4 h-4 rounded border flex items-center justify-center ${isSelected ? 'bg-orange-500 border-orange-500' : 'border-slate-300 bg-white'}`}>
                                                                {isSelected && <Check className="w-3 h-3 text-white" />}
                                                            </div>
                                                            <div className="truncate">
                                                                <div className="text-sm font-medium text-slate-700 truncate">{tool.name}</div>
                                                                <div className="text-xs text-slate-400 capitalize">{tool.type}</div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                            {availableTools.length === 0 && (
                                                <div className="p-4 text-center text-slate-400 text-sm">No tools available</div>
                                            )}
                                        </div>
                                    </div>

                                    {/* KB Selection */}
                                    <div>
                                        <h3 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
                                            <Database className="w-4 h-4 text-blue-500" />
                                            Attached Knowledge
                                            <span className="text-xs font-normal text-slate-400 ml-auto">
                                                {editForm.kbIds?.length || 0} selected
                                            </span>
                                        </h3>
                                        <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50 h-64 overflow-y-auto">
                                            {availableKbs.map(kb => {
                                                const isSelected = editForm.kbIds?.includes(kb.id);
                                                return (
                                                    <div
                                                        key={kb.id}
                                                        onClick={() => toggleKb(kb.id)}
                                                        className={`
                                                            flex items-center justify-between p-3 border-b border-slate-100 cursor-pointer transition-colors
                                                            ${isSelected ? 'bg-blue-50' : 'hover:bg-white'}
                                                        `}
                                                    >
                                                        <div className="flex items-center gap-3 overflow-hidden">
                                                            <div className={`w-4 h-4 rounded border flex items-center justify-center ${isSelected ? 'bg-blue-500 border-blue-500' : 'border-slate-300 bg-white'}`}>
                                                                {isSelected && <Check className="w-3 h-3 text-white" />}
                                                            </div>
                                                            <div className="truncate">
                                                                <div className="text-sm font-medium text-slate-700 truncate">{kb.name}</div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                            {availableKbs.length === 0 && (
                                                <div className="p-4 text-center text-slate-400 text-sm">No knowledge bases available</div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-slate-400 h-full">
                            <Bot className="w-16 h-16 mb-4 opacity-20" />
                            <p>Select an agent to configure</p>
                            <button
                                onClick={handleCreateAgent}
                                className="mt-4 px-4 py-2 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-colors text-sm font-medium"
                            >
                                Create New Agent
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
