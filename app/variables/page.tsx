"use client";

import React, { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { WorkflowVariable, VariableScope, VariableType } from "@/types/variable";
import { PlusCircle, Edit, Trash2 } from "lucide-react";

const VariablesPage: React.FC = () => {
    const [variables, setVariables] = useState<WorkflowVariable[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [editingVariable, setEditingVariable] = useState<WorkflowVariable | null>(null);
    const [newVariable, setNewVariable] = useState<WorkflowVariable>({
        name: "",
        type: VariableType.STRING,
        value: "",
        scope: VariableScope.GLOBAL,
        workflowId: undefined,
    });

    useEffect(() => {
        fetchGlobalVariables();
    }, []);

    const fetchGlobalVariables = async () => {
        try {
            setLoading(true);
            const data = await api.getGlobalVariables();
            setVariables(data);
        } catch (err: any) {
            setError(err.message || "Failed to fetch global variables.");
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setNewVariable((prev) => ({ ...prev, [name]: value }));
    };

    const handleCreateUpdateVariable = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingVariable) {
                // Update existing variable
                await api.updateVariable(editingVariable.id!, { ...newVariable, id: editingVariable.id });
            } else {
                // Create new variable
                await api.createVariable(newVariable);
            }
            setNewVariable({
                name: "",
                type: VariableType.STRING,
                value: "",
                scope: VariableScope.GLOBAL,
                workflowId: undefined,
            });
            setEditingVariable(null);
            await fetchGlobalVariables();
        } catch (err: any) {
            setError(err.message || "Failed to save variable.");
        }
    };

    const handleEditClick = (variable: WorkflowVariable) => {
        setEditingVariable(variable);
        setNewVariable({ ...variable });
    };

    const handleDeleteVariable = async (id: number) => {
        if (!confirm("Are you sure you want to delete this variable?")) return;
        try {
            await api.deleteVariable(id);
            await fetchGlobalVariables();
        } catch (err: any) {
            setError(err.message || "Failed to delete variable.");
        }
    };

    if (loading) {
        return <div className="p-8 text-center">Loading variables...</div>;
    }

    if (error) {
        return <div className="p-8 text-center text-red-500">Error: {error}</div>;
    }

    return (
        <div className="container mx-auto p-8 animate-fade-in">
            <h1 className="text-4xl font-bold mb-8 text-gradient">Variable Management</h1>

            <div className="glass-panel p-6 rounded-lg shadow-xl mb-8">
                <h2 className="text-2xl font-semibold mb-4 text-primary">
                    {editingVariable ? "Edit Variable" : "Create New Global Variable"}
                </h2>
                <form onSubmit={handleCreateUpdateVariable} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-1">
                            Name
                        </label>
                        <input
                            type="text"
                            id="name"
                            name="name"
                            value={newVariable.name}
                            onChange={handleInputChange}
                            required
                            className="w-full p-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-primary focus:border-primary"
                        />
                    </div>
                    <div>
                        <label htmlFor="type" className="block text-sm font-medium text-gray-300 mb-1">
                            Type
                        </label>
                        <select
                            id="type"
                            name="type"
                            value={newVariable.type}
                            onChange={handleInputChange}
                            className="w-full p-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-primary focus:border-primary"
                        >
                            {Object.values(VariableType).map((type) => (
                                <option key={type} value={type}>
                                    {type}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="md:col-span-2">
                        <label htmlFor="value" className="block text-sm font-medium text-gray-300 mb-1">
                            Value
                        </label>
                        <textarea
                            id="value"
                            name="value"
                            value={newVariable.value}
                            onChange={handleInputChange}
                            rows={3}
                            className="w-full p-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-primary focus:border-primary"
                        ></textarea>
                    </div>
                    <div className="md:col-span-2 flex justify-end space-x-2">
                        <button
                            type="submit"
                            className="flex items-center px-4 py-2 bg-primary hover:bg-blue-600 text-white rounded-md shadow-md transition-colors"
                        >
                            <PlusCircle className="mr-2" size={18} />
                            {editingVariable ? "Update Variable" : "Create Variable"}
                        </button>
                        {editingVariable && (
                            <button
                                type="button"
                                onClick={() => {
                                    setEditingVariable(null);
                                    setNewVariable({
                                        name: "",
                                        type: VariableType.STRING,
                                        value: "",
                                        scope: VariableScope.GLOBAL,
                                        workflowId: undefined,
                                    });
                                }}
                                className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-md shadow-md transition-colors"
                            >
                                Cancel
                            </button>
                        )}
                    </div>
                </form>
            </div>

            <div className="glass-panel p-6 rounded-lg shadow-xl">
                <h2 className="text-2xl font-semibold mb-4 text-primary">Global Variables</h2>
                {variables.length === 0 ? (
                    <p className="text-gray-400">No global variables defined yet.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-700">
                            <thead className="bg-gray-800">
                                <tr>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                                        Name
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                                        Type
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                                        Value
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-700">
                                {variables.map((variable) => (
                                    <tr key={variable.id} className="hover:bg-gray-800 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-200">
                                            {variable.name}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                                            {variable.type}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-300 max-w-xs truncate">
                                            {variable.value}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <button
                                                onClick={() => handleEditClick(variable)}
                                                className="text-indigo-400 hover:text-indigo-600 mr-3"
                                                title="Edit"
                                            >
                                                <Edit size={18} />
                                            </button>
                                            <button
                                                onClick={() => handleDeleteVariable(variable.id!)}
                                                className="text-red-400 hover:text-red-600"
                                                title="Delete"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default VariablesPage;