import React, { useState, useEffect } from 'react';
import { Handle, Position, NodeProps, useReactFlow } from 'reactflow';
import { Globe, Link as LinkIcon, CheckCircle2, XCircle, AlertCircle, Clock, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';
import { api } from '@/lib/api';

interface WebScraperNodeData {
    label: string;
    config: {
        url?: string;
    };
    status?: 'idle' | 'running' | 'completed' | 'error';
    output?: any;
    error?: string;
    executionTime?: number;
}

export const WebScraperNode: React.FC<NodeProps<WebScraperNodeData>> = ({ id, data, selected }) => {
    const [url, setUrl] = useState(data.config.url || '');
    const { setNodes } = useReactFlow();

    // Sync local state with global state when data changes
    useEffect(() => {
        setUrl(data.config.url || '');
    }, [data.config.url]);

    const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newUrl = e.target.value;
        setUrl(newUrl);

        // Propagate change to React Flow store
        setNodes((nodes) =>
            nodes.map((node) =>
                node.id === id
                    ? {
                        ...node,
                        data: {
                            ...node.data,
                            config: {
                                ...node.data.config,
                                url: newUrl,
                            },
                        },
                    }
                    : node
            )
        );
    };

    const getStatusColor = () => {
        switch (data.status) {
            case 'running': return 'border-blue-500 ring-2 ring-blue-200';
            case 'completed': return 'border-green-500 ring-2 ring-green-200';
            case 'error': return 'border-red-500 ring-2 ring-red-200';
            default: return selected ? 'border-blue-500 ring-2 ring-blue-200' : 'border-slate-200 hover:border-blue-300';
        }
    };

    const getStatusIcon = () => {
        switch (data.status) {
            case 'running': return <div className="w-3 h-3 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />;
            case 'completed': return <CheckCircle2 className="w-4 h-4 text-green-500" />;
            case 'error': return <XCircle className="w-4 h-4 text-red-500" />;
            default: return <Globe className="w-4 h-4 text-blue-500" />;
        }
    };

    return (
        <div className={cn(
            "w-80 bg-white rounded-xl shadow-sm border transition-all duration-200",
            getStatusColor()
        )}>
            {/* Header */}
            <div className="px-4 py-3 rounded-t-xl flex items-center justify-between bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border-b border-slate-100">
                <div className="flex items-center gap-3">
                    <div className="p-1.5 bg-blue-500/20 rounded-lg backdrop-blur-sm text-blue-600 shadow-sm">
                        <Globe className="w-4 h-4" />
                    </div>
                    <div>
                        <h3 className="text-sm font-bold text-slate-800">Web Scraper</h3>
                        <p className="text-[10px] text-slate-500 font-medium">Extract content from URL</p>
                    </div>
                </div>
                {getStatusIcon()}
            </div>

            {/* Body */}
            <div className="p-3 bg-white rounded-b-xl space-y-3">
                <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                        <LinkIcon className="w-3 h-3" /> Target URL
                    </label>
                    <div className="relative group">
                        <input
                            type="text"
                            value={url}
                            onChange={handleUrlChange}
                            placeholder="https://example.com"
                            className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all placeholder:text-slate-400"
                        />
                        {url && (
                            <a
                                href={url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                                <ExternalLink className="w-3 h-3" />
                            </a>
                        )}
                    </div>
                </div>

                {/* Status & Output */}
                {data.status === 'completed' && data.output && (
                    <div className="mt-2 pt-2 border-t border-slate-100">
                        <div className="flex items-center justify-between mb-1">
                            <span className="text-[10px] font-medium text-slate-500">Output</span>
                            <span className="text-[10px] text-slate-400 flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {data.executionTime}ms
                            </span>
                        </div>
                        <div className="text-xs text-slate-600 bg-slate-50 p-2 rounded border border-slate-100 max-h-20 overflow-y-auto font-mono">
                            {typeof data.output === 'string' ? data.output.substring(0, 100) + '...' : JSON.stringify(data.output)}
                        </div>
                    </div>
                )}

                {data.status === 'error' && (
                    <div className="mt-2 pt-2 border-t border-slate-100">
                        <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 p-2 rounded border border-red-100">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            <span className="line-clamp-2">{data.error}</span>
                        </div>
                    </div>
                )}
            </div>

            {/* Handles */}
            <Handle type="target" position={Position.Left} className="w-3 h-3 !bg-slate-400 border-2 border-white" />
            <Handle type="source" position={Position.Right} className="w-3 h-3 !bg-blue-500 border-2 border-white" />
        </div>
    );
};
