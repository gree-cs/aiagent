"use client";

import dynamic from 'next/dynamic';

const ToolsManager = dynamic(() => import('@/components/tools/ToolsManager'), {
    ssr: false,
    loading: () => <div className="min-h-screen bg-slate-50 flex items-center justify-center">Loading...</div>
});

export default function ToolsPage() {
    return <ToolsManager />;
}
