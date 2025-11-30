import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Database } from 'lucide-react';
import { Node } from 'reactflow';

interface VariableOption {
    nodeId: string;
    nodeLabel: string;
    variableName: string;
    hasOutput: boolean;
    outputPreview?: string;
}

interface VariableSelectorProps {
    currentNodeId: string;
    allNodes: Node[];
    onSelect: (variableName: string) => void;
}

export default function VariableSelector({ currentNodeId, allNodes, onSelect }: VariableSelectorProps) {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Element)) {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
            return () => document.removeEventListener('mousedown', handleClickOutside);
        }
    }, [isOpen]);

    // Get available variables from other nodes
    const availableVariables: VariableOption[] = allNodes
        .filter(node => node.id !== currentNodeId)
        .map(node => {
            const nodeData = node.data as any;
            const stepId = nodeData.sourceStepId || node.id;
            const executionResult = nodeData.executionResult;

            let outputPreview = '';
            if (executionResult?.output) {
                const output = executionResult.output;
                if (typeof output === 'string') {
                    outputPreview = output.length > 50 ? output.substring(0, 50) + '...' : output;
                } else {
                    outputPreview = JSON.stringify(output).substring(0, 50) + '...';
                }
            }

            return {
                nodeId: node.id,
                nodeLabel: nodeData.label || node.id,
                variableName: `${stepId}_response`,
                hasOutput: !!executionResult?.output,
                outputPreview
            };
        });

    const handleSelect = (variable: VariableOption) => {
        onSelect(`{{${variable.variableName}}}`);
        setIsOpen(false);
    };

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 px-3 py-2 bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-lg transition-colors text-sm shadow-sm"
            >
                <Database className="w-4 h-4 text-purple-600" />
                <span className="text-purple-700 font-medium">Insert Variable</span>
                <ChevronDown className={`w-4 h-4 text-purple-600 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Debug button */}
            <button
                onClick={() => {
                    console.log('=== Available Variables Debug ===');
                    console.log('All nodes:', allNodes.map(n => ({
                        id: n.id,
                        label: (n.data as any).label,
                        sourceStepId: (n.data as any).sourceStepId,
                        executionResult: (n.data as any).executionResult
                    })));
                    console.log('Variable names:', availableVariables.map(v => v.variableName));
                }}
                className="absolute -bottom-6 left-0 text-[10px] text-slate-400 hover:text-slate-600"
                title="Click to see debug info in console"
            >
                🔍 Debug
            </button>

            {isOpen && (
                <div className="absolute top-full left-0 mt-2 w-80 bg-white border border-slate-200 rounded-lg shadow-xl z-50 max-h-96 overflow-y-auto">
                    {availableVariables.length === 0 ? (
                        <div className="p-4 text-center text-slate-500 text-sm">
                            No variables available
                        </div>
                    ) : (
                        <div className="py-2">
                            <div className="px-3 py-2 text-xs text-slate-500 font-semibold border-b border-slate-100 uppercase tracking-wider">
                                Select Variable
                            </div>
                            {availableVariables.map((variable) => (
                                <button
                                    key={variable.nodeId}
                                    onClick={() => handleSelect(variable)}
                                    className="w-full px-3 py-3 hover:bg-slate-50 transition-colors text-left border-b border-slate-50 last:border-0"
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="text-sm font-medium text-slate-900 truncate">
                                                    {variable.nodeLabel}
                                                </span>
                                                {variable.hasOutput && (
                                                    <span className="px-1.5 py-0.5 bg-emerald-50 text-emerald-600 text-[10px] rounded border border-emerald-100 font-medium">
                                                        Executed
                                                    </span>
                                                )}
                                            </div>
                                            <code className="text-xs text-purple-600 font-mono bg-purple-50 px-1 py-0.5 rounded">
                                                {`{{${variable.variableName}}}`}
                                            </code>
                                            {variable.hasOutput && variable.outputPreview && (
                                                <div className="mt-2 p-2 bg-slate-50 rounded text-xs text-slate-500 font-mono truncate border border-slate-100">
                                                    {variable.outputPreview}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
