import React from 'react';
import { Play, Loader2, Zap, DollarSign } from 'lucide-react';

interface PlaygroundOutputProps {
    output: string;
    loading: boolean;
    metrics?: {
        promptTokens: number;
        completionTokens: number;
        totalTokens: number;
    };
    onRun: () => void;
}

export default function PlaygroundOutput({ output, loading, metrics, onRun }: PlaygroundOutputProps) {
    const cost = metrics ? (metrics.promptTokens * 0.075 / 1000000) + (metrics.completionTokens * 0.30 / 1000000) : 0;

    return (
        <div className="flex flex-col h-full bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                <h3 className="font-semibold text-slate-700">Output</h3>
                <button
                    onClick={onRun}
                    disabled={loading}
                    className="flex items-center gap-2 px-4 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium shadow-sm shadow-blue-200"
                >
                    {loading ? <Loader2 size={16} className="animate-spin" /> : <Play size={16} />}
                    Run
                </button>
            </div>

            <div className="flex-1 p-4 overflow-y-auto bg-slate-50/30">
                {output ? (
                    <div className="prose prose-sm max-w-none text-slate-700 whitespace-pre-wrap font-mono text-sm leading-relaxed">
                        {output}
                    </div>
                ) : (
                    <div className="h-full flex items-center justify-center text-slate-400 text-sm italic">
                        Generated output will appear here...
                    </div>
                )}
            </div>

            {metrics && (
                <div className="border-t border-slate-100 bg-slate-50 p-3 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-1.5 text-slate-600" title="Total Tokens">
                            <Zap size={14} className="text-amber-500" />
                            <span className="font-mono">{metrics.totalTokens}</span>
                            <span className="text-slate-400">tokens</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-slate-600" title="Estimated Cost">
                            <DollarSign size={14} className="text-green-600" />
                            <span className="font-mono">${cost.toFixed(6)}</span>
                        </div>
                    </div>
                    <div className="text-slate-400 font-mono">
                        {metrics.promptTokens} in / {metrics.completionTokens} out
                    </div>
                </div>
            )}
        </div>
    );
}
