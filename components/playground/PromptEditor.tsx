import React from 'react';
import { Variable } from 'lucide-react';

interface PromptEditorProps {
    prompt: string;
    onChange: (value: string) => void;
    variables: { key: string; value: string }[];
    onVariablesChange: (variables: { key: string; value: string }[]) => void;
}

export default function PromptEditor({ prompt, onChange, variables, onVariablesChange }: PromptEditorProps) {
    const handleVariableAdd = () => {
        onVariablesChange([...variables, { key: '', value: '' }]);
    };

    const handleVariableChange = (index: number, field: 'key' | 'value', value: string) => {
        const newVariables = [...variables];
        newVariables[index][field] = value;
        onVariablesChange(newVariables);
    };

    const handleVariableDelete = (index: number) => {
        const newVariables = variables.filter((_, i) => i !== index);
        onVariablesChange(newVariables);
    };

    return (
        <div className="flex flex-col h-full bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                <h3 className="font-semibold text-slate-700">Prompt</h3>
                <button
                    onClick={handleVariableAdd}
                    className="text-xs flex items-center gap-1 text-blue-600 hover:text-blue-700 font-medium px-2 py-1 rounded hover:bg-blue-50 transition-colors"
                >
                    <Variable size={14} />
                    Add Variable
                </button>
            </div>

            <div className="flex-1 p-4">
                <textarea
                    value={prompt}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder="Enter your prompt here... Use {{variable}} for dynamic values."
                    className="w-full h-full resize-none outline-none text-slate-700 font-mono text-sm leading-relaxed placeholder:text-slate-300"
                />
            </div>

            {variables.length > 0 && (
                <div className="border-t border-slate-100 bg-slate-50 p-4 max-h-48 overflow-y-auto">
                    <h4 className="text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wider">Variables</h4>
                    <div className="space-y-2">
                        {variables.map((variable, index) => (
                            <div key={index} className="flex gap-2 items-center">
                                <div className="relative flex-1">
                                    <span className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 font-mono text-xs">{'{{'}</span>
                                    <input
                                        type="text"
                                        value={variable.key}
                                        onChange={(e) => handleVariableChange(index, 'key', e.target.value)}
                                        placeholder="key"
                                        className="w-full pl-6 pr-2 py-1.5 text-xs border border-slate-200 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none font-mono"
                                    />
                                    <span className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 font-mono text-xs">{'}}'}</span>
                                </div>
                                <span className="text-slate-400">=</span>
                                <input
                                    type="text"
                                    value={variable.value}
                                    onChange={(e) => handleVariableChange(index, 'value', e.target.value)}
                                    placeholder="value"
                                    className="flex-1 px-2 py-1.5 text-xs border border-slate-200 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                                />
                                <button
                                    onClick={() => handleVariableDelete(index)}
                                    className="text-slate-400 hover:text-red-500 p-1"
                                >
                                    &times;
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
