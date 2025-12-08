import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { Node } from 'reactflow';
import { WorkflowNodeData, ErrorHandlingConfig } from '@/types/workflow';
import ConditionalPanel from './panels/ConditionalPanel';
import LoopPanel from './panels/LoopPanel';
import ErrorHandlingPanel from './panels/ErrorHandlingPanel';
import KBQueryStepPanel from './panels/KBQueryStepPanel';
import McpToolPanel from './panels/McpToolPanel';
import SubWorkflowPanel from './panels/SubWorkflowPanel';
import VariableSelector from './VariableSelector';

interface PropertyPanelProps {
    selectedNode: Node | null;
    allNodes?: Node[];
    onClose: () => void;
    onUpdate: (nodeId: string, data: any) => void;
}

export default function PropertyPanel({ selectedNode, allNodes = [], onClose, onUpdate }: PropertyPanelProps) {
    const [nodeConfig, setNodeConfig] = useState<any>({});
    const [errorHandlingConfig, setErrorHandlingConfig] = useState<ErrorHandlingConfig>({
        enabled: false,
        maxRetries: 0,
        initialDelayMillis: 0,
    });
    const promptTextareaRef = React.useRef<HTMLTextAreaElement>(null);
    const urlInputRef = React.useRef<HTMLInputElement>(null);
    const bodyTextareaRef = React.useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
        if (selectedNode) {
            setNodeConfig(selectedNode.data.config || {});
            setErrorHandlingConfig(selectedNode.data.config?.errorHandling || {
                enabled: false,
                maxRetries: 0,
                initialDelayMillis: 0,
            });
        }
    }, [selectedNode]);

    if (!selectedNode) return null;

    const nodeData = selectedNode.data as WorkflowNodeData;
    const nodeType = nodeData.type;

    const handleSave = () => {
        const updatedConfig = {
            ...nodeConfig,
            errorHandling: errorHandlingConfig.enabled ? errorHandlingConfig : undefined,
        };
        onUpdate(selectedNode.id, { ...selectedNode.data, config: updatedConfig });
        onClose();
    };

    // Render different panels based on node type
    if (nodeType === 'CONDITION') {
        return (
            <div className="w-80 glass-panel border-l border-slate-200 p-6 overflow-y-auto flex flex-col bg-white/80">
                <ConditionalPanel
                    nodeData={{
                        condition: nodeData.condition || '',
                        trueBranch: nodeData.trueBranch || [],
                        falseBranch: nodeData.falseBranch || []
                    }}
                    nodeId={selectedNode.id}
                    allNodes={allNodes}
                    availableNodes={allNodes.map(node => ({
                        id: node.id,
                        label: node.data.label || node.id,
                        type: node.type || 'default'
                    }))}
                    onUpdate={(newData) => setNodeConfig((prevConfig: any) => ({ ...prevConfig, ...newData }))}
                />
                <ErrorHandlingPanel
                    config={errorHandlingConfig}
                    onUpdate={setErrorHandlingConfig}
                />
                <div className="flex justify-end mt-4">
                    <button
                        onClick={handleSave}
                        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors shadow-sm"
                    >
                        Save Changes
                    </button>
                    <button
                        onClick={onClose}
                        className="ml-2 px-4 py-2 bg-white text-slate-700 border border-slate-200 rounded hover:bg-slate-50 transition-colors shadow-sm"
                    >
                        Close
                    </button>
                </div>
            </div>
        );
    }

    if (nodeType === 'LOOP') {
        return (
            <div className="w-80 glass-panel border-l border-slate-200 p-6 overflow-y-auto flex flex-col bg-white/80">
                <LoopPanel
                    nodeData={{
                        loopType: (nodeData as any).loopType || 'while',
                        condition: (nodeData as any).condition || '',
                        loopVariable: (nodeData as any).loopVariable || '',
                        maxIterations: (nodeData as any).maxIterations || 100,
                        loopBody: (nodeData as any).loopBody || []
                    }}
                    nodeId={selectedNode.id}
                    allNodes={allNodes}
                    availableNodes={allNodes.map(node => ({
                        id: node.id,
                        label: node.data.label || node.id,
                        type: node.type || 'default'
                    }))}
                    onUpdate={(newData) => setNodeConfig((prevConfig: any) => ({ ...prevConfig, ...newData }))}
                />
                <ErrorHandlingPanel
                    config={errorHandlingConfig}
                    onUpdate={setErrorHandlingConfig}
                />
                <div className="flex justify-end mt-4">
                    <button
                        onClick={handleSave}
                        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors shadow-sm"
                    >
                        Save Changes
                    </button>
                    <button
                        onClick={onClose}
                        className="ml-2 px-4 py-2 bg-white text-slate-700 border border-slate-200 rounded hover:bg-slate-50 transition-colors shadow-sm"
                    >
                        Close
                    </button>
                </div>
            </div>
        );
    }

    if (nodeType === 'KNOWLEDGE_BASE') {
        return (
            <div className="w-80 glass-panel border-l border-slate-200 overflow-y-auto flex flex-col bg-white/80">
                <KBQueryStepPanel
                    step={{
                        ...selectedNode,
                        config: nodeConfig
                    }}
                    onUpdate={(updatedStep) => {
                        const newData = {
                            ...selectedNode.data,
                            config: updatedStep.config
                        };
                        onUpdate(selectedNode.id, newData);
                        onClose();
                    }}
                />
            </div>
        );
    }



    if (nodeType === 'MEMORY') {
        return (
            <div className="w-80 glass-panel border-l border-slate-200 p-6 overflow-y-auto flex flex-col bg-white/80">
                <div className="space-y-4">
                    <div>
                        <label className="mb-1 block text-sm font-medium text-slate-700">Action</label>
                        <select
                            className="w-full rounded-md border border-slate-200 bg-white p-2 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                            value={nodeConfig.action || 'READ'}
                            onChange={(e) => setNodeConfig({ ...nodeConfig, action: e.target.value })}
                        >
                            <option value="READ">Read (Search)</option>
                            <option value="WRITE">Write (Save)</option>
                        </select>
                    </div>

                    {nodeConfig.action === 'WRITE' ? (
                        <>
                            <div>
                                <label className="mb-1 block text-sm font-medium text-slate-700">Content</label>
                                <textarea
                                    className="h-24 w-full rounded-md border border-slate-200 bg-white p-2 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 resize-none"
                                    value={nodeConfig.content || ''}
                                    onChange={(e) => setNodeConfig({ ...nodeConfig, content: e.target.value })}
                                    placeholder="Content to save (supports {{variables}})"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-medium text-slate-700">Metadata (JSON)</label>
                                <textarea
                                    className="h-24 w-full rounded-md border border-slate-200 bg-white p-2 text-sm font-mono text-slate-700 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 resize-none"
                                    value={nodeConfig.metadata || ''}
                                    onChange={(e) => setNodeConfig({ ...nodeConfig, metadata: e.target.value })}
                                    placeholder='{"source": "user", "topic": "{{topic}}"}'
                                />
                            </div>
                        </>
                    ) : (
                        <>
                            <div>
                                <label className="mb-1 block text-sm font-medium text-slate-700">Query</label>
                                <textarea
                                    className="h-24 w-full rounded-md border border-slate-200 bg-white p-2 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 resize-none"
                                    value={nodeConfig.query || ''}
                                    onChange={(e) => setNodeConfig({ ...nodeConfig, query: e.target.value })}
                                    placeholder="Search query (supports {{variables}})"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-medium text-slate-700">Limit</label>
                                <input
                                    type="number"
                                    className="w-full rounded-md border border-slate-200 bg-white p-2 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                                    value={nodeConfig.limit || 5}
                                    onChange={(e) => setNodeConfig({ ...nodeConfig, limit: parseInt(e.target.value) })}
                                />
                            </div>
                        </>
                    )}
                </div>

                <div className="flex justify-end mt-4">
                    <button
                        onClick={handleSave}
                        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors shadow-sm"
                    >
                        Save Changes
                    </button>
                    <button
                        onClick={onClose}
                        className="ml-2 px-4 py-2 bg-white text-slate-700 border border-slate-200 rounded hover:bg-slate-50 transition-colors shadow-sm"
                    >
                        Close
                    </button>
                </div>
            </div>
        );
    }

    if (nodeType === 'MCP_TOOL') {
        return (
            <div className="w-80 glass-panel border-l border-slate-200 p-6 overflow-y-auto flex flex-col bg-white/80">
                <McpToolPanel
                    nodeData={nodeData.config || {}}
                    nodeId={selectedNode.id}
                    allNodes={allNodes}
                    onUpdate={(newData) => setNodeConfig((prevConfig: any) => ({ ...prevConfig, ...newData }))}
                />
                <ErrorHandlingPanel
                    config={errorHandlingConfig}
                    onUpdate={setErrorHandlingConfig}
                />
                <div className="flex justify-end mt-4">
                    <button
                        onClick={handleSave}
                        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors shadow-sm"
                    >
                        Save Changes
                    </button>
                    <button
                        onClick={onClose}
                        className="ml-2 px-4 py-2 bg-white text-slate-700 border border-slate-200 rounded hover:bg-slate-50 transition-colors shadow-sm"
                    >
                        Close
                    </button>
                </div>
            </div>
        );
    }

    if (nodeType === 'SUB_WORKFLOW') {
        return (
            <div className="w-80 glass-panel border-l border-slate-200 p-6 overflow-y-auto flex flex-col bg-white/80">
                <SubWorkflowPanel
                    nodeData={nodeData.config || {}}
                    nodeId={selectedNode.id}
                    allNodes={allNodes}
                    onUpdate={(newData) => setNodeConfig((prevConfig: any) => ({ ...prevConfig, ...newData }))}
                />
                <ErrorHandlingPanel
                    config={errorHandlingConfig}
                    onUpdate={setErrorHandlingConfig}
                />
                <div className="flex justify-end mt-4">
                    <button
                        onClick={handleSave}
                        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors shadow-sm"
                    >
                        Save Changes
                    </button>
                    <button
                        onClick={onClose}
                        className="ml-2 px-4 py-2 bg-white text-slate-700 border border-slate-200 rounded hover:bg-slate-50 transition-colors shadow-sm"
                    >
                        Close
                    </button>
                </div>
            </div>
        );
    }

    // For other node types (LLM, HTTP, etc.)
    return (
        <div className="w-80 glass-panel border-l border-slate-200 p-6 flex flex-col gap-4 overflow-y-auto bg-white/80">
            <div className="flex justify-between items-center">
                <h3 className="font-semibold text-lg text-slate-800">Node Properties</h3>
                <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
                    <X size={20} />
                </button>
            </div>

            <div className="flex flex-col gap-4">
                <div>
                    <label className="text-sm text-slate-500 mb-2 block">Node Type</label>
                    <div className="px-3 py-2 bg-slate-50 rounded-lg border border-slate-200 text-slate-700">
                        {selectedNode.data.label}
                    </div>
                </div>

                <div>
                    <label className="text-sm text-slate-500 mb-2 block">Node ID</label>
                    <div className="px-3 py-2 bg-slate-50 rounded-lg border border-slate-200 text-xs font-mono text-slate-600">
                        {selectedNode.id}
                    </div>
                </div>

                {(nodeType === 'LLM' || nodeType === 'HTTP_REQUEST') && (
                    <h4 className="font-semibold text-md text-slate-700 mt-2">Specific Configuration</h4>
                )}

                {nodeType === 'LLM' && (
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <label className="text-sm text-slate-500 block">Prompt</label>
                            <VariableSelector
                                currentNodeId={selectedNode.id}
                                allNodes={allNodes}
                                onSelect={(variable) => {
                                    const textarea = promptTextareaRef.current;
                                    if (textarea) {
                                        const start = textarea.selectionStart;
                                        const end = textarea.selectionEnd;
                                        const text = nodeConfig.prompt || '';
                                        const newText = text.substring(0, start) + variable + text.substring(end);
                                        setNodeConfig({ ...nodeConfig, prompt: newText });

                                        // Restore cursor position after the inserted variable
                                        setTimeout(() => {
                                            textarea.focus();
                                            const newPosition = start + variable.length;
                                            textarea.setSelectionRange(newPosition, newPosition);
                                        }, 0);
                                    }
                                }}
                            />
                        </div>
                        <textarea
                            ref={promptTextareaRef}
                            value={nodeConfig.prompt || ''}
                            onChange={(e) => setNodeConfig({ ...nodeConfig, prompt: e.target.value })}
                            placeholder="Enter your prompt here..."
                            className="w-full px-3 py-2 bg-white rounded-lg border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none resize-none h-32 text-slate-700 placeholder-slate-400 transition-all"
                        />
                    </div>
                )}

                {nodeType === 'HTTP_REQUEST' && (
                    <>
                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <label className="text-sm text-slate-500 block">URL</label>
                                <VariableSelector
                                    currentNodeId={selectedNode.id}
                                    allNodes={allNodes}
                                    onSelect={(variable) => {
                                        const input = urlInputRef.current;
                                        if (input) {
                                            const start = input.selectionStart || 0;
                                            const end = input.selectionEnd || 0;
                                            const text = nodeConfig.url || '';
                                            const newText = text.substring(0, start) + variable + text.substring(end);
                                            setNodeConfig({ ...nodeConfig, url: newText });
                                            setTimeout(() => {
                                                input.focus();
                                                const newPosition = start + variable.length;
                                                input.setSelectionRange(newPosition, newPosition);
                                            }, 0);
                                        }
                                    }}
                                />
                            </div>
                            <input
                                ref={urlInputRef}
                                type="text"
                                value={nodeConfig.url || ''}
                                onChange={(e) => setNodeConfig({ ...nodeConfig, url: e.target.value })}
                                placeholder="https://api.example.com/endpoint"
                                className="w-full px-3 py-2 bg-white rounded-lg border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none text-slate-700 placeholder-slate-400 transition-all"
                            />
                        </div>

                        <div>
                            <label className="text-sm text-slate-500 mb-2 block">Method</label>
                            <select
                                value={nodeConfig.method || 'GET'}
                                onChange={(e) => setNodeConfig({ ...nodeConfig, method: e.target.value })}
                                className="w-full px-3 py-2 bg-white rounded-lg border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none text-slate-700 transition-all"
                            >
                                <option value="GET">GET</option>
                                <option value="POST">POST</option>
                                <option value="PUT">PUT</option>
                                <option value="DELETE">DELETE</option>
                            </select>
                        </div>

                        {(nodeConfig.method === 'POST' || nodeConfig.method === 'PUT') && (
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <label className="text-sm text-slate-500 block">Request Body (JSON)</label>
                                    <VariableSelector
                                        currentNodeId={selectedNode.id}
                                        allNodes={allNodes}
                                        onSelect={(variable) => {
                                            const textarea = bodyTextareaRef.current;
                                            if (textarea) {
                                                const start = textarea.selectionStart;
                                                const end = textarea.selectionEnd;
                                                const text = nodeConfig.body || '';
                                                const newText = text.substring(0, start) + variable + text.substring(end);
                                                setNodeConfig({ ...nodeConfig, body: newText });
                                                setTimeout(() => {
                                                    textarea.focus();
                                                    const newPosition = start + variable.length;
                                                    textarea.setSelectionRange(newPosition, newPosition);
                                                }, 0);
                                            }
                                        }}
                                    />
                                </div>
                                <textarea
                                    ref={bodyTextareaRef}
                                    value={nodeConfig.body || ''}
                                    onChange={(e) => setNodeConfig({ ...nodeConfig, body: e.target.value })}
                                    placeholder='{"key": "value"}'
                                    className="w-full px-3 py-2 bg-white rounded-lg border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none resize-none h-24 font-mono text-xs text-slate-700 placeholder-slate-400 transition-all"
                                />
                            </div>
                        )}
                    </>
                )}
            </div>

            <ErrorHandlingPanel
                config={errorHandlingConfig}
                onUpdate={setErrorHandlingConfig}
            />

            <div className="flex justify-end mt-auto gap-2">
                <button
                    onClick={handleSave}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium shadow-sm"
                >
                    Save Changes
                </button>
                <button
                    onClick={onClose}
                    className="px-4 py-2 bg-white text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors font-medium shadow-sm"
                >
                    Close
                </button>
            </div>
        </div>
    );
}
