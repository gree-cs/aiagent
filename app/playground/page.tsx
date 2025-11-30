'use client';

import React, { useState } from 'react';
import PromptEditor from '@/components/playground/PromptEditor';
import ModelSettings from '@/components/playground/ModelSettings';
import PlaygroundOutput from '@/components/playground/PlaygroundOutput';
import { api } from '@/lib/api';
import { FlaskConical } from 'lucide-react';

export default function PlaygroundPage() {
    const [prompt, setPrompt] = useState('');
    const [variables, setVariables] = useState<{ key: string; value: string }[]>([]);
    const [config, setConfig] = useState({
        temperature: 0.7,
        maxOutputTokens: 1024,
        topP: 0.95,
        topK: 40
    });
    const [output, setOutput] = useState('');
    const [metrics, setMetrics] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    const handleRun = async () => {
        setLoading(true);
        setOutput('');
        setMetrics(null);
        try {
            const variableMap = variables.reduce((acc, curr) => {
                if (curr.key) acc[curr.key] = curr.value;
                return acc;
            }, {} as Record<string, string>);

            const response = await api.post('/api/playground/run', {
                prompt,
                model: 'gemini-1.5-flash',
                config,
                variables: variableMap
            });

            setOutput(response.content);
            setMetrics({
                promptTokens: response.promptTokens,
                completionTokens: response.completionTokens,
                totalTokens: response.totalTokens
            });
        } catch (error) {
            console.error('Playground run failed', error);
            setOutput('Error: Failed to run prompt. Check console for details.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="h-screen flex flex-col bg-slate-50">
            {/* Header */}
            <header className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0">
                <div className="flex items-center gap-2 text-indigo-600">
                    <FlaskConical className="w-6 h-6" />
                    <h1 className="font-bold text-lg tracking-tight text-slate-800">Prompt Playground</h1>
                </div>
                <a href="/" className="text-sm font-medium text-slate-400 hover:text-indigo-600 transition-colors">Back to Home</a>
            </header>

            {/* Main Content */}
            <div className="flex-1 flex overflow-hidden p-6 gap-6">
                {/* Left: Prompt Editor */}
                <div className="flex-1 flex flex-col min-w-0">
                    <PromptEditor
                        prompt={prompt}
                        onChange={setPrompt}
                        variables={variables}
                        onVariablesChange={setVariables}
                    />
                </div>

                {/* Right: Settings & Output */}
                <div className="w-[400px] flex flex-col gap-6 shrink-0">
                    <div className="flex-1 min-h-0">
                        <PlaygroundOutput
                            output={output}
                            loading={loading}
                            metrics={metrics}
                            onRun={handleRun}
                        />
                    </div>
                    <div className="shrink-0">
                        <ModelSettings
                            config={config}
                            onChange={setConfig}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
