import React, { useState, useEffect } from 'react';
import { Plus, Trash2, ArrowRight } from 'lucide-react';
import { api } from '@/lib/api';
import VariableSelector from '../VariableSelector';

interface SubWorkflowPanelProps {
    nodeData: {
        workflowId?: string;
        inputMappings?: Record<string, string>;
        outputMappings?: Record<string, string>;
    };
    nodeId: string;
    allNodes: any[];
    onUpdate: (data: any) => void;
}

export default function SubWorkflowPanel({ nodeData, nodeId, allNodes, onUpdate }: SubWorkflowPanelProps) {
    const [workflows, setWorkflows] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        loadWorkflows();
    }, []);

    const loadWorkflows = async () => {
        setLoading(true);
        try {
            const data = await api.get('/api/workflows');
            // Filter out current workflow to prevent direct recursion (though backend handles it, UI should be safe)
            // But we don't know current workflow ID easily here without props.
            // Let's just show all for now.
            setWorkflows(data);
        } catch (error) {
            console.error("Failed to load workflows", error);
        } finally {
            setLoading(false);
        }
    };

    const handleInputMappingChange = (key: string, value: string) => {
        const newMappings = { ...nodeData.inputMappings, [key]: value };
        onUpdate({ inputMappings: newMappings });
    };

    const addInputMapping = () => {
        const newMappings = { ...nodeData.inputMappings, "": "" };
        onUpdate({ inputMappings: newMappings });
    };

    const removeInputMapping = (key: string) => {
        const newMappings = { ...nodeData.inputMappings };
        delete newMappings[key];
        onUpdate({ inputMappings: newMappings });
    };

    // Helper to rename key in object
    const renameInputKey = (oldKey: string, newKey: string) => {
        if (oldKey === newKey) return;
        const newMappings = { ...nodeData.inputMappings };
        const value = newMappings[oldKey];
        delete newMappings[oldKey];
        newMappings[newKey] = value;
        onUpdate({ inputMappings: newMappings });
    };

    const handleOutputMappingChange = (key: string, value: string) => {
        const newMappings = { ...nodeData.outputMappings, [key]: value };
        onUpdate({ outputMappings: newMappings });
    };

    const addOutputMapping = () => {
        const newMappings = { ...nodeData.outputMappings, "": "" };
        onUpdate({ outputMappings: newMappings });
    };

    const removeOutputMapping = (key: string) => {
        const newMappings = { ...nodeData.outputMappings };
        delete newMappings[key];
        onUpdate({ outputMappings: newMappings });
    };

    const renameOutputKey = (oldKey: string, newKey: string) => {
        if (oldKey === newKey) return;
        const newMappings = { ...nodeData.outputMappings };
        const value = newMappings[oldKey];
        delete newMappings[oldKey];
        newMappings[newKey] = value;
        onUpdate({ outputMappings: newMappings });
    };

    return (
        <div className="space-y-6">
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Target Workflow</label>
                <select
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={nodeData.workflowId || ''}
                    onChange={(e) => onUpdate({ workflowId: e.target.value })}
                    disabled={loading}
                >
                    <option value="">Select a workflow...</option>
                    {workflows.map(wf => (
                        <option key={wf.id} value={wf.id}>
                            {wf.name}
                        </option>
                    ))}
                </select>
            </div>

            {/* Input Mappings: Sub-Workflow Variable <- Parent Expression */}
            <div>
                <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-medium text-slate-700">Input Mappings</label>
                    <button onClick={addInputMapping} className="text-blue-600 hover:bg-blue-50 p-1 rounded">
                        <Plus className="w-4 h-4" />
                    </button>
                </div>
                <p className="text-xs text-slate-500 mb-3">
                    Map parent variables to the sub-workflow's inputs.
                </p>
                <div className="space-y-2">
                    {Object.entries(nodeData.inputMappings || {}).map(([subVar, parentExpr], index) => (
                        <div key={index} className="flex items-center gap-2 bg-slate-50 p-2 rounded-lg border border-slate-200">
                            <div className="flex-1">
                                <input
                                    placeholder="Sub-Workflow Var"
                                    className="w-full bg-transparent text-xs border-b border-slate-300 focus:border-blue-500 outline-none px-1 py-0.5"
                                    value={subVar}
                                    onChange={(e) => renameInputKey(subVar, e.target.value)}
                                />
                            </div>
                            <ArrowRight className="w-3 h-3 text-slate-400" />
                            <div className="flex-1 relative">
                                <div className="flex items-center">
                                    <input
                                        placeholder="Parent Value/Expr"
                                        className="w-full bg-transparent text-xs border-b border-slate-300 focus:border-blue-500 outline-none px-1 py-0.5"
                                        value={parentExpr}
                                        onChange={(e) => handleInputMappingChange(subVar, e.target.value)}
                                    />
                                    <VariableSelector
                                        currentNodeId={nodeId}
                                        allNodes={allNodes}
                                        onSelect={(variable) => handleInputMappingChange(subVar, parentExpr + variable)}
                                    />
                                </div>
                            </div>
                            <button onClick={() => removeInputMapping(subVar)} className="text-slate-400 hover:text-red-500">
                                <Trash2 className="w-3 h-3" />
                            </button>
                        </div>
                    ))}
                    {(!nodeData.inputMappings || Object.keys(nodeData.inputMappings).length === 0) && (
                        <div className="text-center py-4 text-xs text-slate-400 border border-dashed border-slate-200 rounded-lg">
                            No input mappings defined
                        </div>
                    )}
                </div>
            </div>

            {/* Output Mappings: Parent Variable <- Sub-Workflow Variable */}
            <div>
                <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-medium text-slate-700">Output Mappings</label>
                    <button onClick={addOutputMapping} className="text-blue-600 hover:bg-blue-50 p-1 rounded">
                        <Plus className="w-4 h-4" />
                    </button>
                </div>
                <p className="text-xs text-slate-500 mb-3">
                    Map sub-workflow outputs back to parent variables.
                </p>
                <div className="space-y-2">
                    {Object.entries(nodeData.outputMappings || {}).map(([parentVar, subVar], index) => (
                        <div key={index} className="flex items-center gap-2 bg-slate-50 p-2 rounded-lg border border-slate-200">
                            <div className="flex-1">
                                <input
                                    placeholder="Parent Var Name"
                                    className="w-full bg-transparent text-xs border-b border-slate-300 focus:border-blue-500 outline-none px-1 py-0.5"
                                    value={parentVar}
                                    onChange={(e) => renameOutputKey(parentVar, e.target.value)}
                                />
                            </div>
                            <ArrowRight className="w-3 h-3 text-slate-400" />
                            <div className="flex-1">
                                <input
                                    placeholder="Sub-Workflow Var"
                                    className="w-full bg-transparent text-xs border-b border-slate-300 focus:border-blue-500 outline-none px-1 py-0.5"
                                    value={subVar}
                                    onChange={(e) => handleOutputMappingChange(parentVar, e.target.value)}
                                />
                            </div>
                            <button onClick={() => removeOutputMapping(parentVar)} className="text-slate-400 hover:text-red-500">
                                <Trash2 className="w-3 h-3" />
                            </button>
                        </div>
                    ))}
                    {(!nodeData.outputMappings || Object.keys(nodeData.outputMappings).length === 0) && (
                        <div className="text-center py-4 text-xs text-slate-400 border border-dashed border-slate-200 rounded-lg">
                            No output mappings defined
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
