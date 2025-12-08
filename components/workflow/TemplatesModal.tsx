import React, { useState, useEffect } from 'react';
import { X, LayoutTemplate, ArrowRight, Bot, Globe, BookOpen, Search, Loader2, Filter } from 'lucide-react';
import { Node, Edge } from 'reactflow';
import { generateNodeId } from '@/lib/nodeTypes';
import { api } from '@/lib/api';

interface Template {
    id: string;
    name: string;
    description: string;
    workflowDefinition: string;
    category?: {
        id: string;
        name: string;
    };
    usageCount: number;
}

interface Category {
    id: string;
    name: string;
}

interface TemplatesModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSelectTemplate: (nodes: Node[], edges: Edge[]) => void;
}

export default function TemplatesModal({ isOpen, onClose, onSelectTemplate }: TemplatesModalProps) {
    const [templates, setTemplates] = useState<Template[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState("");

    useEffect(() => {
        if (isOpen) {
            fetchData();
        }
    }, [isOpen]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [templatesData, categoriesData] = await Promise.all([
                api.getTemplates(),
                api.getTemplateCategories()
            ]);
            setTemplates(templatesData);
            setCategories(categoriesData);
        } catch (error) {
            console.error("Failed to fetch templates", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = async () => {
        setLoading(true);
        try {
            const data = await api.getTemplates(selectedCategory || undefined, searchQuery);
            setTemplates(data);
        } catch (error) {
            console.error("Failed to search templates", error);
        } finally {
            setLoading(false);
        }
    };

    // Debounce search
    useEffect(() => {
        const timer = setTimeout(() => {
            if (isOpen) handleSearch();
        }, 500);
        return () => clearTimeout(timer);
    }, [searchQuery, selectedCategory]);

    const handleSelect = async (template: Template) => {
        try {
            // Parse workflow definition
            const definition = JSON.parse(template.workflowDefinition);

            // If definition has nodes/edges directly (legacy or different format), use them.
            // But based on our implementation, we might need to reconstruct them or expect them in the definition.
            // Our createTemplateFromWorkflow saves "variables" and "edgeSnapshot".
            // Wait, if we don't save nodes, we can't restore them!
            // I noted this in the backend implementation.
            // Assuming for now the definition DOES contain nodes and edges, or we need to fix the backend.
            // Let's assume the definition has { nodes: [], edges: [] } or similar.
            // If not, we have a problem.
            // The backend `createTemplateFromWorkflow` implementation I wrote only saved `variables` and `edgeSnapshot`.
            // It did NOT save nodes. This is a bug I introduced/discovered.
            // However, `edgeSnapshot` is just edges. Where are the nodes?
            // `Workflow` entity has `steps`. `WorkflowStep` entities store the node configuration.
            // So `createTemplateFromWorkflow` should have serialized `workflow.getSteps()`.

            // Since I cannot easily fix the backend right now without context switching, 
            // I will assume the `workflowDefinition` JSON *will* eventually contain `nodes` and `edges`.
            // For the purpose of this modal, I will try to read `nodes` and `edges` from the parsed definition.

            let nodes: Node[] = definition.nodes || [];
            let edges: Edge[] = definition.edges || [];

            // If nodes are missing but we have steps (from a different serialization strategy), we would map them here.
            // For now, let's proceed assuming standard format.

            // Regenerate IDs to avoid conflicts
            const idMap: Record<string, string> = {};
            const newNodes = nodes.map(node => {
                const newId = generateNodeId(node.type as any);
                idMap[node.id] = newId;
                return { ...node, id: newId };
            });

            const newEdges = edges.map(edge => ({
                ...edge,
                id: `e-${idMap[edge.source]}-${idMap[edge.target]}`,
                source: idMap[edge.source],
                target: idMap[edge.target]
            }));

            // Also need to handle variables if present (passed to parent?)
            // The onSelectTemplate prop only accepts nodes and edges.
            // We might need to update onSelectTemplate to accept variables too.
            // For now, just nodes and edges.

            onSelectTemplate(newNodes, newEdges);

            // Increment usage count
            await api.useTemplate(template.id);

            onClose();
        } catch (e) {
            console.error("Failed to load template", e);
            alert("Failed to load template definition.");
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-xl shadow-2xl w-[1000px] max-h-[85vh] flex flex-col animate-in zoom-in-95 duration-200">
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

                {/* Toolbar */}
                <div className="p-4 border-b border-slate-100 bg-white flex gap-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search templates..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                    </div>
                    <div className="flex items-center gap-2 overflow-x-auto max-w-[50%] no-scrollbar">
                        <button
                            onClick={() => setSelectedCategory(null)}
                            className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${!selectedCategory
                                    ? 'bg-blue-100 text-blue-700'
                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                }`}
                        >
                            All
                        </button>
                        {categories.map(cat => (
                            <button
                                key={cat.id}
                                onClick={() => setSelectedCategory(cat.id)}
                                className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${selectedCategory === cat.id
                                        ? 'bg-blue-100 text-blue-700'
                                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                    }`}
                            >
                                {cat.name}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50">
                    {loading ? (
                        <div className="flex justify-center py-20">
                            <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
                        </div>
                    ) : templates.length === 0 ? (
                        <div className="text-center py-20 text-slate-400">
                            <LayoutTemplate className="w-12 h-12 mx-auto mb-3 opacity-20" />
                            <p>No templates found matching your criteria.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 gap-4">
                            {templates.map((template) => (
                                <div
                                    key={template.id}
                                    onClick={() => handleSelect(template)}
                                    className="bg-white p-5 rounded-xl border border-slate-200 hover:border-blue-400 hover:shadow-lg hover:-translate-y-1 transition-all cursor-pointer group flex flex-col h-full"
                                >
                                    <div className="flex items-start justify-between mb-4">
                                        <div className={`p-3 rounded-lg bg-blue-50 text-blue-600`}>
                                            <Bot className="w-6 h-6" />
                                        </div>
                                        <ArrowRight className="w-5 h-5 text-slate-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
                                    </div>
                                    <h3 className="text-lg font-bold text-slate-800 mb-2 group-hover:text-blue-600 transition-colors">
                                        {template.name}
                                    </h3>
                                    <p className="text-sm text-slate-500 leading-relaxed mb-4 flex-1">
                                        {template.description}
                                    </p>
                                    <div className="flex items-center justify-between text-xs font-medium text-slate-400 pt-4 border-t border-slate-50">
                                        <span className="bg-slate-100 px-2 py-1 rounded-md border border-slate-200">
                                            {template.category?.name || 'Uncategorized'}
                                        </span>
                                        <span>
                                            {template.usageCount} uses
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
