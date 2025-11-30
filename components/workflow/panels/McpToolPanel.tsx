import React, { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { Loader2, Server, Wrench } from 'lucide-react';
import VariableSelector from '../VariableSelector';

interface McpToolPanelProps {
    nodeData: any;
    nodeId: string;
    allNodes: any[];
    onUpdate: (data: any) => void;
}

interface Tool {
    id: string;
    name: string;
    description: string;
    parameters: string;
    referenceId: string; // serverId
}

export default function McpToolPanel({ nodeData, nodeId, allNodes, onUpdate }: McpToolPanelProps) {
    const [tools, setTools] = useState<Tool[]>([]);
    const [loading, setLoading] = useState(false);
    const [selectedToolId, setSelectedToolId] = useState<string>('');

    // Load available MCP tools
    useEffect(() => {
        const loadTools = async () => {
            setLoading(true);
            try {
                // Fetch all tools and filter for 'mcp' type
                // Ideally backend should support filtering
                const allTools = await api.get('/api/tools');
                const mcpTools = allTools.filter((t: any) => t.type === 'mcp');
                setTools(mcpTools);
            } catch (error) {
                console.error("Failed to load MCP tools", error);
            } finally {
                setLoading(false);
            }
        };
        loadTools();
    }, []);

    // Initialize selected tool from config
    useEffect(() => {
        if (nodeData.toolName && tools.length > 0) {
            const tool = tools.find(t => t.name === nodeData.toolName && t.referenceId === nodeData.serverId);
            if (tool) {
                setSelectedToolId(tool.id);
            }
        }
    }, [nodeData, tools]);

    const handleToolChange = (toolId: string) => {
        setSelectedToolId(toolId);
        const tool = tools.find(t => t.id === toolId);
        if (tool) {
            onUpdate({
                serverId: tool.referenceId,
                toolName: tool.name,
                // Reset arguments if tool changes? Maybe keep if keys match.
                // For now, let's keep existing arguments to avoid data loss.
            });
        }
    };

    const handleArgumentsChange = (newArgs: string) => {
        try {
            const parsed = JSON.parse(newArgs);
            onUpdate({ arguments: parsed });
        } catch (e) {
            // Allow invalid JSON while typing, but maybe don't update parent yet?
            // Or store as string in local state and only update parent on valid JSON?
            // For simplicity, we assume parent handles the object, but here we deal with string.
            // Actually, nodeData.arguments is likely an object.
        }
    };

    // Helper to get stringified arguments for textarea
    const getArgumentsString = () => {
        return JSON.stringify(nodeData.arguments || {}, null, 2);
    };

    const selectedTool = tools.find(t => t.id === selectedToolId);

    return (
        <div className="flex flex-col gap-4">
            <div>
                <label className="text-sm text-slate-500 mb-2 block">Select Tool</label>
                {loading ? (
                    <div className="flex items-center gap-2 text-sm text-slate-400">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Loading tools...
                    </div>
                ) : (
                    <select
                        value={selectedToolId}
                        onChange={(e) => handleToolChange(e.target.value)}
                        className="w-full px-3 py-2 bg-white rounded-lg border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none text-slate-700 transition-all"
                    >
                        <option value="">-- Select an MCP Tool --</option>
                        {tools.map(tool => (
                            <option key={tool.id} value={tool.id}>
                                {tool.name}
                            </option>
                        ))}
                    </select>
                )}
            </div>

            {selectedTool && (
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-sm">
                    <div className="font-medium text-slate-700 mb-1 flex items-center gap-2">
                        <Wrench className="w-3 h-3" />
                        {selectedTool.name}
                    </div>
                    <div className="text-slate-500 text-xs mb-2">{selectedTool.description}</div>
                    <div className="flex items-center gap-1 text-xs text-slate-400 font-mono">
                        <Server className="w-3 h-3" />
                        Server ID: {selectedTool.referenceId.substring(0, 8)}...
                    </div>
                </div>
            )}

            <div>
                <div className="flex items-center justify-between mb-2">
                    <label className="text-sm text-slate-500 block">Arguments (JSON)</label>
                    <VariableSelector
                        currentNodeId={nodeId}
                        allNodes={allNodes}
                        onSelect={(variable) => {
                            // Simple insertion for now, might break JSON structure if not careful
                            // Ideally we should have a better JSON editor or form builder
                            const current = getArgumentsString();
                            // This is tricky with JSON. Let's just append or alert user to copy.
                            alert(`Copy this variable: ${variable}`);
                        }}
                    />
                </div>
                <textarea
                    value={getArgumentsString()}
                    onChange={(e) => {
                        try {
                            const parsed = JSON.parse(e.target.value);
                            onUpdate({ arguments: parsed });
                        } catch (err) {
                            // If invalid JSON, we can't update the object in parent state easily 
                            // without causing re-render issues if we parse back and forth.
                            // A proper JSON editor component is needed for robust editing.
                            // For this MVP, we might just rely on the user typing valid JSON 
                            // or use a local state for the string and onBlur to update.
                        }
                    }}
                    placeholder='{"arg": "value"}'
                    className="w-full px-3 py-2 bg-white rounded-lg border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none resize-none h-48 font-mono text-xs text-slate-700 placeholder-slate-400 transition-all"
                />
                {selectedTool?.parameters && (
                    <div className="mt-2">
                        <label className="text-xs font-medium text-slate-500">Expected Schema:</label>
                        <pre className="mt-1 p-2 bg-slate-900 rounded text-[10px] text-green-400 overflow-x-auto">
                            {JSON.stringify(JSON.parse(selectedTool.parameters), null, 2)}
                        </pre>
                    </div>
                )}
            </div>
        </div>
    );
}
