import React, { useState } from 'react';
import { X, Plus, Trash2, Save, Variable } from 'lucide-react';

export interface WorkflowVariable {
    id: string;
    key: string;
    value: string;
    type: 'string' | 'number' | 'boolean' | 'json';
    description?: string;
}

interface VariableManagerProps {
    isOpen: boolean;
    onClose: () => void;
    variables: WorkflowVariable[];
    onUpdate: (variables: WorkflowVariable[]) => void;
}

export default function VariableManager({ isOpen, onClose, variables, onUpdate }: VariableManagerProps) {
    const [localVariables, setLocalVariables] = useState<WorkflowVariable[]>(variables);
    const [isDirty, setIsDirty] = useState(false);

    // Sync local state when props change
    React.useEffect(() => {
        setLocalVariables(variables);
    }, [variables]);

    const handleAdd = () => {
        const newVar: WorkflowVariable = {
            id: crypto.randomUUID(),
            key: '',
            value: '',
            type: 'string',
            description: ''
        };
        setLocalVariables([...localVariables, newVar]);
        setIsDirty(true);
    };

    const handleChange = (id: string, field: keyof WorkflowVariable, value: string) => {
        setLocalVariables(prev => prev.map(v =>
            v.id === id ? { ...v, [field]: value } : v
        ));
        setIsDirty(true);
    };

    const handleDelete = (id: string) => {
        setLocalVariables(prev => prev.filter(v => v.id !== id));
        setIsDirty(true);
    };

    const handleSave = () => {
        onUpdate(localVariables);
        setIsDirty(false);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-xl shadow-2xl w-[800px] max-h-[80vh] flex flex-col animate-in zoom-in-95 duration-200">
                {/* Header */}
                <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50 rounded-t-xl">
                    <div className="flex items-center gap-2">
                        <div className="p-2 bg-purple-100 rounded-lg text-purple-600">
                            <Variable className="w-5 h-5" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-slate-800">Global Variables</h2>
                            <p className="text-xs text-slate-500">Manage variables accessible across the workflow</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-slate-200 rounded-lg transition-colors text-slate-500"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto p-6">
                    {localVariables.length === 0 ? (
                        <div className="text-center py-12 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50">
                            <Variable className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                            <h3 className="text-slate-600 font-medium mb-1">No Variables Defined</h3>
                            <p className="text-slate-400 text-sm mb-4">Create variables to store and reuse data</p>
                            <button
                                onClick={handleAdd}
                                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center gap-2 mx-auto"
                            >
                                <Plus className="w-4 h-4" />
                                Add First Variable
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            <div className="grid grid-cols-12 gap-4 px-2 py-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                                <div className="col-span-3">Key</div>
                                <div className="col-span-2">Type</div>
                                <div className="col-span-3">Value</div>
                                <div className="col-span-3">Description</div>
                                <div className="col-span-1"></div>
                            </div>

                            {localVariables.map((variable) => (
                                <div key={variable.id} className="grid grid-cols-12 gap-4 items-center bg-white p-2 rounded-lg border border-slate-200 hover:border-purple-200 hover:shadow-sm transition-all group">
                                    <div className="col-span-3">
                                        <input
                                            type="text"
                                            value={variable.key}
                                            onChange={(e) => handleChange(variable.id, 'key', e.target.value)}
                                            placeholder="e.g. API_KEY"
                                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-md text-sm font-mono focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                                        />
                                    </div>
                                    <div className="col-span-2">
                                        <select
                                            value={variable.type}
                                            onChange={(e) => handleChange(variable.id, 'type', e.target.value as any)}
                                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                                        >
                                            <option value="string">String</option>
                                            <option value="number">Number</option>
                                            <option value="boolean">Boolean</option>
                                            <option value="json">JSON</option>
                                        </select>
                                    </div>
                                    <div className="col-span-3">
                                        <input
                                            type="text"
                                            value={variable.value}
                                            onChange={(e) => handleChange(variable.id, 'value', e.target.value)}
                                            placeholder="Value..."
                                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                                        />
                                    </div>
                                    <div className="col-span-3">
                                        <input
                                            type="text"
                                            value={variable.description || ''}
                                            onChange={(e) => handleChange(variable.id, 'description', e.target.value)}
                                            placeholder="Optional description"
                                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                                        />
                                    </div>
                                    <div className="col-span-1 flex justify-end">
                                        <button
                                            onClick={() => handleDelete(variable.id)}
                                            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            ))}

                            <button
                                onClick={handleAdd}
                                className="w-full py-3 border-2 border-dashed border-slate-200 rounded-lg text-slate-500 hover:border-purple-300 hover:text-purple-600 hover:bg-purple-50 transition-all flex items-center justify-center gap-2 text-sm font-medium"
                            >
                                <Plus className="w-4 h-4" />
                                Add Variable
                            </button>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-slate-200 bg-slate-50 rounded-b-xl flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 text-slate-600 hover:bg-slate-200 rounded-lg transition-colors text-sm font-medium"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={!isDirty}
                        className={`
              px-4 py-2 rounded-lg text-white text-sm font-medium flex items-center gap-2 transition-all
              ${isDirty
                                ? 'bg-purple-600 hover:bg-purple-700 shadow-lg shadow-purple-500/20'
                                : 'bg-slate-300 cursor-not-allowed'}
            `}
                    >
                        <Save className="w-4 h-4" />
                        Save Changes
                    </button>
                </div>
            </div>
        </div>
    );
}
