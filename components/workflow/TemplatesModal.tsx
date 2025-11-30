import React from 'react';
import { X, LayoutTemplate, ArrowRight, Bot, Globe, BookOpen } from 'lucide-react';
import { Node, Edge } from 'reactflow';
import { generateNodeId } from '@/lib/nodeTypes';

interface Template {
    id: string;
    name: string;
    description: string;
    icon: any;
    color: string;
    nodes: Node[];
    edges: Edge[];
}

interface TemplatesModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSelectTemplate: (nodes: Node[], edges: Edge[]) => void;
}

export default function TemplatesModal({ isOpen, onClose, onSelectTemplate }: TemplatesModalProps) {
    if (!isOpen) return null;

    const templates: Template[] = [
        {
            id: 'simple-chat',
            name: 'Simple Chat',
            description: 'Basic LLM chat flow with start and end points.',
            icon: Bot,
            color: 'bg-blue-100 text-blue-600',
            nodes: [
                { id: '1', type: 'START', position: { x: 100, y: 100 }, data: { label: 'Start', type: 'START' } },
                { id: '2', type: 'LLM', position: { x: 100, y: 250 }, data: { label: 'LLM Chat', type: 'LLM', config: { prompt: '{{input}}' } } },
                { id: '3', type: 'END', position: { x: 100, y: 450 }, data: { label: 'End', type: 'END' } }
            ],
            edges: [
                { id: 'e1-2', source: '1', target: '2' },
                { id: 'e2-3', source: '2', target: '3' }
            ]
        },
        {
            id: 'rag-flow',
            name: 'RAG Knowledge Base',
            description: 'Retrieve context from Knowledge Base before generating response.',
            icon: BookOpen,
            color: 'bg-purple-100 text-purple-600',
            nodes: [
                { id: '1', type: 'START', position: { x: 100, y: 100 }, data: { label: 'Start', type: 'START' } },
                { id: '2', type: 'KNOWLEDGE_BASE', position: { x: 100, y: 250 }, data: { label: 'Search KB', type: 'KNOWLEDGE_BASE', config: { query: '{{input}}' } } },
                { id: '3', type: 'LLM', position: { x: 100, y: 450 }, data: { label: 'Generate Answer', type: 'LLM', config: { prompt: 'Context: {{2.output}}\n\nQuestion: {{input}}' } } },
                { id: '4', type: 'END', position: { x: 100, y: 650 }, data: { label: 'End', type: 'END' } }
            ],
            edges: [
                { id: 'e1-2', source: '1', target: '2' },
                { id: 'e2-3', source: '2', target: '3' },
                { id: 'e3-4', source: '3', target: '4' }
            ]
        },
        {
            id: 'api-chain',
            name: 'API Chaining',
            description: 'Call an external API and process the result.',
            icon: Globe,
            color: 'bg-emerald-100 text-emerald-600',
            nodes: [
                { id: '1', type: 'START', position: { x: 100, y: 100 }, data: { label: 'Start', type: 'START' } },
                { id: '2', type: 'HTTP_REQUEST', position: { x: 100, y: 250 }, data: { label: 'Fetch Data', type: 'HTTP_REQUEST', config: { url: 'https://api.example.com/data', method: 'GET' } } },
                { id: '3', type: 'LLM', position: { x: 100, y: 450 }, data: { label: 'Summarize', type: 'LLM', config: { prompt: 'Summarize this: {{2.output}}' } } },
                { id: '4', type: 'END', position: { x: 100, y: 650 }, data: { label: 'End', type: 'END' } }
            ],
            edges: [
                { id: 'e1-2', source: '1', target: '2' },
                { id: 'e2-3', source: '2', target: '3' },
                { id: 'e3-4', source: '3', target: '4' }
            ]
        }
    ];

    const handleSelect = (template: Template) => {
        // Regenerate IDs to avoid conflicts
        const idMap: Record<string, string> = {};
        const newNodes = template.nodes.map(node => {
            const newId = generateNodeId(node.type as any);
            idMap[node.id] = newId;
            return { ...node, id: newId };
        });

        const newEdges = template.edges.map(edge => ({
            ...edge,
            id: `e-${idMap[edge.source]}-${idMap[edge.target]}`,
            source: idMap[edge.source],
            target: idMap[edge.target]
        }));

        onSelectTemplate(newNodes, newEdges);
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-xl shadow-2xl w-[900px] max-h-[80vh] flex flex-col animate-in zoom-in-95 duration-200">
                {/* Header */}
                <div className="p-6 border-b border-slate-200 flex items-center justify-between bg-slate-50 rounded-t-xl">
                    <div>
                        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                            <LayoutTemplate className="w-6 h-6 text-blue-600" />
                            Workflow Templates
                        </h2>
                        <p className="text-sm text-slate-500 mt-1">Choose a template to jumpstart your workflow</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-slate-200 rounded-lg transition-colors text-slate-500"
                    >
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50">
                    <div className="grid grid-cols-2 gap-4">
                        {templates.map((template) => {
                            const Icon = template.icon;
                            return (
                                <div
                                    key={template.id}
                                    onClick={() => handleSelect(template)}
                                    className="bg-white p-5 rounded-xl border border-slate-200 hover:border-blue-400 hover:shadow-lg hover:-translate-y-1 transition-all cursor-pointer group"
                                >
                                    <div className="flex items-start justify-between mb-4">
                                        <div className={`p-3 rounded-lg ${template.color}`}>
                                            <Icon className="w-6 h-6" />
                                        </div>
                                        <ArrowRight className="w-5 h-5 text-slate-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
                                    </div>
                                    <h3 className="text-lg font-bold text-slate-800 mb-2 group-hover:text-blue-600 transition-colors">
                                        {template.name}
                                    </h3>
                                    <p className="text-sm text-slate-500 leading-relaxed">
                                        {template.description}
                                    </p>
                                    <div className="mt-4 flex items-center gap-2 text-xs font-medium text-slate-400">
                                        <span className="bg-slate-100 px-2 py-1 rounded-md border border-slate-200">
                                            {template.nodes.length} Nodes
                                        </span>
                                        <span className="bg-slate-100 px-2 py-1 rounded-md border border-slate-200">
                                            {template.edges.length} Connections
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}
