"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";
import { api } from "@/lib/api";
import { AgentMemory, AgentMemoryType } from "@/types/agent-memory";
import { PlusCircle, Trash2, Search } from "lucide-react";

const AgentMemoryPage: React.FC = () => {
    const params = useParams();
    const agentId = params.agentId as string || "default-agent"; // Default agentId for now

    const [memories, setMemories] = useState<AgentMemory[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [newMemoryContent, setNewMemoryContent] = useState<string>("");
    const [newMemoryType, setNewMemoryType] = useState<AgentMemoryType>(AgentMemoryType.FACT);
    const [searchTerm, setSearchTerm] = useState<string>("");
    const [filterType, setFilterType] = useState<AgentMemoryType | "ALL">("ALL");

    const fetchMemories = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            let fetchedMemories: AgentMemory[] = [];

            if (filterType === "ALL") {
                fetchedMemories = await api.getAgentMemoriesByAgentId(agentId);
            } else {
                // For simplicity, search by type and then filter by keyword client-side
                // A more robust solution would call a backend search endpoint directly
                fetchedMemories = await api.getAgentMemoriesByAgentIdAndType(agentId, filterType);
            }

            if (searchTerm) {
                fetchedMemories = fetchedMemories.filter(mem =>
                    mem.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    mem.metadata?.toLowerCase().includes(searchTerm.toLowerCase())
                );
            }
            setMemories(fetchedMemories);
        } catch (err: any) {
            setError(err.message || "Failed to fetch memories.");
        } finally {
            setLoading(false);
        }
    }, [agentId, filterType, searchTerm]);

    useEffect(() => {
        fetchMemories();
    }, [fetchMemories]);

    const handleCreateMemory = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMemoryContent.trim()) return;
        try {
            await api.createAgentMemory(agentId, {
                type: newMemoryType,
                content: newMemoryContent,
                metadata: undefined, // For simplicity, no metadata input for now
            });
            setNewMemoryContent("");
            await fetchMemories();
        } catch (err: any) {
            setError(err.message || "Failed to create memory.");
        }
    };

    const handleDeleteMemory = async (id: number) => {
        if (!confirm("Are you sure you want to delete this memory?")) return;
        try {
            await api.deleteAgentMemory(id);
            await fetchMemories();
        } catch (err: any) {
            setError(err.message || "Failed to delete memory.");
        }
    };

    const formatTimestamp = (isoString: string) => {
        return new Date(isoString).toLocaleString();
    };

    if (loading) {
        return <div className="p-8 text-center">Loading memories...</div>;
    }

    if (error) {
        return <div className="p-8 text-center text-red-500">Error: {error}</div>;
    }

    return (
        <div className="container mx-auto p-8 animate-fade-in">
            <h1 className="text-4xl font-bold mb-8 text-gradient">Agent Memory for "{agentId}"</h1>

            <div className="glass-panel p-6 rounded-lg shadow-xl mb-8">
                <h2 className="text-2xl font-semibold mb-4 text-primary">Add New Memory</h2>
                <form onSubmit={handleCreateMemory} className="flex flex-col gap-4">
                    <div>
                        <label htmlFor="memoryType" className="block text-sm font-medium text-gray-300 mb-1">
                            Memory Type
                        </label>
                        <select
                            id="memoryType"
                            value={newMemoryType}
                            onChange={(e) => setNewMemoryType(e.target.value as AgentMemoryType)}
                            className="w-full p-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-primary focus:border-primary"
                        >
                            {Object.values(AgentMemoryType).map((type) => (
                                <option key={type} value={type}>
                                    {type.charAt(0).toUpperCase() + type.slice(1).toLowerCase()}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="memoryContent" className="block text-sm font-medium text-gray-300 mb-1">
                            Content
                        </label>
                        <textarea
                            id="memoryContent"
                            value={newMemoryContent}
                            onChange={(e) => setNewMemoryContent(e.target.value)}
                            rows={4}
                            required
                            placeholder="Enter memory content here..."
                            className="w-full p-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-primary focus:border-primary"
                        ></textarea>
                    </div>
                    <button
                        type="submit"
                        className="flex items-center justify-center px-4 py-2 bg-primary hover:bg-blue-600 text-white rounded-md shadow-md transition-colors"
                    >
                        <PlusCircle className="mr-2" size={18} />
                        Add Memory
                    </button>
                </form>
            </div>

            <div className="glass-panel p-6 rounded-lg shadow-xl">
                <h2 className="text-2xl font-semibold mb-4 text-primary">Memory List</h2>

                <div className="flex flex-col md:flex-row gap-4 mb-6">
                    <div className="relative flex-grow">
                        <input
                            type="text"
                            placeholder="Search memories..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full p-2 pl-10 bg-gray-700 border border-gray-600 rounded-md focus:ring-primary focus:border-primary"
                        />
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    </div>
                    <select
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value as AgentMemoryType | "ALL")}
                        className="p-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-primary focus:border-primary md:w-auto"
                    >
                        <option value="ALL">All Types</option>
                        {Object.values(AgentMemoryType).map((type) => (
                            <option key={type} value={type}>
                                {type.charAt(0).toUpperCase() + type.slice(1).toLowerCase()}
                            </option>
                        ))}
                    </select>
                </div>

                {memories.length === 0 ? (
                    <p className="text-gray-400">No memories found for "{agentId}".</p>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {memories.map((memory) => (
                            <div key={memory.id} className="glass-panel p-4 rounded-lg shadow-sm border border-gray-700">
                                <div className="flex justify-between items-start mb-2">
                                    <span className="px-2 py-1 bg-blue-800 text-blue-100 text-xs font-semibold rounded-full">
                                        {memory.type.charAt(0).toUpperCase() + memory.type.slice(1).toLowerCase()}
                                    </span>
                                    <button
                                        onClick={() => handleDeleteMemory(memory.id!)}
                                        className="text-red-400 hover:text-red-600"
                                        title="Delete Memory"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                                <p className="text-gray-200 mb-2">{memory.content}</p>
                                <p className="text-xs text-gray-500">Recorded: {formatTimestamp(memory.timestamp)}</p>
                                {memory.metadata && (
                                    <pre className="text-xs text-gray-500 bg-gray-800 p-2 rounded mt-2 overflow-x-auto">
                                        Metadata: {memory.metadata}
                                    </pre>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default AgentMemoryPage;
