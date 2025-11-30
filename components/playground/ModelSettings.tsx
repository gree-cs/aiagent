import React from 'react';
import { Settings2, Sliders } from 'lucide-react';

interface ModelConfig {
    temperature: number;
    maxOutputTokens: number;
    topP: number;
    topK: number;
}

interface ModelSettingsProps {
    config: ModelConfig;
    onChange: (config: ModelConfig) => void;
}

export default function ModelSettings({ config, onChange }: ModelSettingsProps) {
    const handleChange = (field: keyof ModelConfig, value: number) => {
        onChange({ ...config, [field]: value });
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center gap-2">
                <Settings2 size={16} className="text-slate-500" />
                <h3 className="font-semibold text-slate-700">Settings</h3>
            </div>

            <div className="p-4 space-y-6">
                <div>
                    <div className="flex justify-between mb-2">
                        <label className="text-xs font-medium text-slate-600">Temperature</label>
                        <span className="text-xs font-mono text-slate-500">{config.temperature}</span>
                    </div>
                    <input
                        type="range"
                        min="0"
                        max="2"
                        step="0.1"
                        value={config.temperature}
                        onChange={(e) => handleChange('temperature', parseFloat(e.target.value))}
                        className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    />
                    <p className="text-[10px] text-slate-400 mt-1">Controls randomness: higher values make output more creative.</p>
                </div>

                <div>
                    <div className="flex justify-between mb-2">
                        <label className="text-xs font-medium text-slate-600">Max Output Tokens</label>
                        <span className="text-xs font-mono text-slate-500">{config.maxOutputTokens}</span>
                    </div>
                    <input
                        type="range"
                        min="1"
                        max="8192"
                        step="1"
                        value={config.maxOutputTokens}
                        onChange={(e) => handleChange('maxOutputTokens', parseInt(e.target.value))}
                        className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    />
                </div>

                <div>
                    <div className="flex justify-between mb-2">
                        <label className="text-xs font-medium text-slate-600">Top P</label>
                        <span className="text-xs font-mono text-slate-500">{config.topP}</span>
                    </div>
                    <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.01"
                        value={config.topP}
                        onChange={(e) => handleChange('topP', parseFloat(e.target.value))}
                        className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    />
                </div>

                <div>
                    <div className="flex justify-between mb-2">
                        <label className="text-xs font-medium text-slate-600">Top K</label>
                        <span className="text-xs font-mono text-slate-500">{config.topK}</span>
                    </div>
                    <input
                        type="range"
                        min="1"
                        max="40"
                        step="1"
                        value={config.topK}
                        onChange={(e) => handleChange('topK', parseInt(e.target.value))}
                        className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    />
                </div>
            </div>
        </div>
    );
}
