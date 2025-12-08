"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { TemplateCard } from '@/components/templates/TemplateCard';
import { Search, LayoutGrid, Loader2 } from 'lucide-react';

export default function TemplateMarketPage() {
    const router = useRouter();
    const [templates, setTemplates] = useState<any[]>([]);
    const [categories, setCategories] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [templatesData, categoriesData] = await Promise.all([
                api.getTemplates(),
                api.getTemplateCategories()
            ]);
            setTemplates(templatesData);
            setCategories(categoriesData);
        } catch (error) {
            console.error('Failed to fetch data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = async () => {
        try {
            setLoading(true);
            const data = await api.getTemplates(selectedCategory || undefined, searchQuery);
            setTemplates(data);
        } catch (error) {
            console.error('Failed to search templates:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCategoryClick = async (categoryId: string | null) => {
        setSelectedCategory(categoryId);
        try {
            setLoading(true);
            const data = await api.getTemplates(categoryId || undefined, searchQuery);
            setTemplates(data);
        } catch (error) {
            console.error('Failed to filter templates:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleUseTemplate = async (template: any) => {
        try {
            const workflow = await api.useTemplate(template.id);
            router.push(`/workflows/${workflow.id}`);
        } catch (error) {
            console.error('Failed to create workflow from template:', error);
            alert('创建工作流失败，请重试');
        }
    };

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Header */}
            <div className="bg-white border-b border-slate-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        <div>
                            <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                                <LayoutGrid className="h-6 w-6 text-indigo-600" />
                                模板市场
                            </h1>
                            <p className="mt-1 text-sm text-slate-500">
                                选择一个模板快速开始您的 AI 工作流
                            </p>
                        </div>

                        <div className="relative max-w-md w-full">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Search className="h-5 w-5 text-slate-400" />
                            </div>
                            <input
                                type="text"
                                className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg leading-5 bg-white placeholder-slate-500 focus:outline-none focus:placeholder-slate-400 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition duration-150 ease-in-out"
                                placeholder="搜索模板..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                            />
                        </div>
                    </div>

                    {/* Categories */}
                    <div className="mt-6 flex flex-wrap gap-2">
                        <button
                            onClick={() => handleCategoryClick(null)}
                            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${selectedCategory === null
                                    ? 'bg-indigo-600 text-white'
                                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                                }`}
                        >
                            全部
                        </button>
                        {categories.map((category) => (
                            <button
                                key={category.id}
                                onClick={() => handleCategoryClick(category.id)}
                                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${selectedCategory === category.id
                                        ? 'bg-indigo-600 text-white'
                                        : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                                    }`}
                            >
                                {category.name}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {loading ? (
                    <div className="flex justify-center items-center h-64">
                        <Loader2 className="h-8 w-8 text-indigo-600 animate-spin" />
                    </div>
                ) : templates.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {templates.map((template) => (
                            <TemplateCard
                                key={template.id}
                                template={template}
                                onUse={handleUseTemplate}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20">
                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-100 mb-4">
                            <LayoutGrid className="h-8 w-8 text-slate-400" />
                        </div>
                        <h3 className="text-lg font-medium text-slate-900">没有找到模板</h3>
                        <p className="mt-1 text-slate-500">
                            尝试调整搜索关键词或选择其他分类
                        </p>
                    </div>
                )}
            </main>
        </div>
    );
}
