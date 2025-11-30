"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { Plus, Trash2, MessageSquare, Bot } from "lucide-react";

interface Conversation {
    id: string;
    title: string;
    createdAt: string;
    updatedAt: string;
}

interface AgentProfile {
    id: string;
    name: string;
}

interface Props {
    currentConversationId: string | null;
    onSelectConversation: (id: string) => void;
    onNewConversation: () => void;
    selectedAgentId: string | null;
    onSelectAgent: (id: string | null) => void;
}

export default function ConversationSidebar({
    currentConversationId,
    onSelectConversation,
    onNewConversation,
    selectedAgentId,
    onSelectAgent
}: Props) {
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [agents, setAgents] = useState<AgentProfile[]>([]);
    const [loading, setLoading] = useState(true);

    const loadConversations = async () => {
        try {
            const data = await api.get("/api/conversations");
            setConversations(data);
        } catch (error) {
            console.error("Failed to load conversations", error);
        } finally {
            setLoading(false);
        }
    };

    const loadAgents = async () => {
        try {
            const data = await api.get("/api/agent-profiles");
            if (Array.isArray(data)) {
                setAgents(data);
            } else {
                console.warn("Agent profiles data is not an array:", data);
                setAgents([]);
            }
        } catch (error) {
            console.error("Failed to load agents", error);
            setAgents([]);
        }
    };

    useEffect(() => {
        loadConversations();
        loadAgents();
    }, []);

    const handleDelete = async (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (!confirm("Delete this conversation?")) return;

        try {
            await api.delete(`/api/conversations/${id}`);
            setConversations(conversations.filter(c => c.id !== id));
            if (currentConversationId === id) {
                onNewConversation();
            }
        } catch (error) {
            console.error("Failed to delete conversation", error);
        }
    };

    const handleNew = async () => {
        try {
            const newConv = await api.post("/api/conversations", { title: "New Chat" });
            setConversations([newConv, ...conversations]);
            onSelectConversation(newConv.id);
        } catch (error) {
            console.error("Failed to create conversation", error);
        }
    };

    return (
        <div className="w-64 h-full border-r border-slate-200 glass-panel flex flex-col bg-white/50">
            {/* Agent Selector */}
            <div className="p-4 border-b border-slate-200 bg-slate-50/50">
                <label className="block text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wider">
                    Active Agent
                </label>
                <div className="relative">
                    <select
                        value={selectedAgentId || ""}
                        onChange={(e) => onSelectAgent(e.target.value || null)}
                        className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none cursor-pointer"
                    >
                        <option value="">Default Assistant</option>
                        {agents.map(agent => (
                            <option key={agent.id} value={agent.id}>
                                {agent.name}
                            </option>
                        ))}
                    </select>
                    <Bot className="absolute left-3 top-2.5 w-4 h-4 text-slate-400 pointer-events-none" />
                </div>
            </div>

            {/* Header */}
            <div className="p-4 border-b border-slate-200">
                <button
                    onClick={handleNew}
                    className="w-full flex items-center gap-2 justify-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors shadow-sm"
                >
                    <Plus size={16} />
                    New Chat
                </button>
            </div>

            {/* Conversations List */}
            <div className="flex-1 overflow-y-auto p-2 space-y-1">
                {loading ? (
                    <div className="text-center text-slate-400 mt-4">Loading...</div>
                ) : conversations.length === 0 ? (
                    <div className="text-center text-slate-500 mt-4 text-sm">
                        No conversations yet
                    </div>
                ) : (
                    conversations.map((conv) => (
                        <div
                            key={conv.id}
                            onClick={() => onSelectConversation(conv.id)}
                            className={`
                                group flex items-center justify-between p-3 rounded-lg cursor-pointer transition-colors
                                ${currentConversationId === conv.id
                                    ? "bg-blue-50 border border-blue-200 text-blue-700"
                                    : "hover:bg-slate-100 text-slate-700"
                                }
                            `}
                        >
                            <div className="flex items-center gap-2 flex-1 min-w-0">
                                <MessageSquare size={14} className={`flex-shrink-0 ${currentConversationId === conv.id ? "text-blue-500" : "text-slate-400"}`} />
                                <span className="text-sm truncate font-medium">{conv.title}</span>
                            </div>
                            <button
                                onClick={(e) => handleDelete(conv.id, e)}
                                className="opacity-0 group-hover:opacity-100 p-1 hover:bg-rose-100 rounded transition-opacity"
                            >
                                <Trash2 size={14} className="text-rose-400" />
                            </button>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
