import Image from "next/image";
import { ArrowRight, Zap, MessageSquare, Database, FlaskConical, LayoutGrid } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden bg-slate-50">
      {/* Dynamic Background */}
      <div className="absolute inset-0 bg-grid-pattern opacity-[0.6] pointer-events-none" />
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-indigo-500/10 blur-[100px] animate-pulse-soft" />
        <div className="absolute top-[20%] -right-[10%] w-[40%] h-[40%] rounded-full bg-violet-500/10 blur-[100px] animate-pulse-soft" style={{ animationDelay: "1s" }} />
      </div>

      <main className="flex flex-col gap-12 items-center text-center z-10 max-w-7xl w-full px-6 py-20">

        {/* Hero Section */}
        <div className="animate-fade-in space-y-8 max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-indigo-100 shadow-sm text-indigo-600 text-sm font-medium mb-4 hover:bg-indigo-50 transition-colors cursor-default animate-float">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
            </span>
            Enterprise-Grade AI Orchestration
          </div>

          <h1 className="text-6xl sm:text-7xl md:text-8xl font-bold tracking-tight text-slate-900 leading-[1.1]">
            Ai2Agent <span className="text-gradient-primary">Platform</span>
          </h1>

          <p className="text-xl sm:text-2xl text-slate-600 max-w-2xl mx-auto leading-relaxed font-light">
            Orchestrate intelligent workflows and converse with advanced AI agents in one unified, secure platform.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
            <a href="/workflows" className="btn-primary px-8 py-4 rounded-xl font-semibold text-lg flex items-center justify-center gap-2 group">
              Get Started
              <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </a>
            <a href="#" className="px-8 py-4 rounded-xl bg-white border border-slate-200 text-slate-700 font-semibold text-lg hover:bg-slate-50 hover:border-slate-300 transition-all shadow-sm">
              Documentation
            </a>
          </div>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 w-full mt-20 animate-fade-in" style={{ animationDelay: "0.2s" }}>

          <a href="/workflows" className="glass-card p-8 rounded-3xl group block text-left h-full">
            <div className="w-14 h-14 rounded-2xl bg-indigo-50 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
              <Zap className="w-7 h-7 text-indigo-600" />
            </div>
            <h2 className="text-2xl font-bold mb-3 text-slate-900 group-hover:text-indigo-600 transition-colors">Workflows</h2>
            <p className="text-slate-600 text-base leading-relaxed">
              Design and execute complex task sequences with our visual workflow engine.
            </p>
          </a>

          <a href="/chat" className="glass-card p-8 rounded-3xl group block text-left h-full">
            <div className="w-14 h-14 rounded-2xl bg-violet-50 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
              <MessageSquare className="w-7 h-7 text-violet-600" />
            </div>
            <h2 className="text-2xl font-bold mb-3 text-slate-900 group-hover:text-violet-600 transition-colors">AI Chat</h2>
            <p className="text-slate-600 text-base leading-relaxed">
              Engage in deep, context-aware conversations with specialized AI assistants.
            </p>
          </a>

          <a href="/knowledge" className="glass-card p-8 rounded-3xl group block text-left h-full">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
              <Database className="w-7 h-7 text-emerald-600" />
            </div>
            <h2 className="text-2xl font-bold mb-3 text-slate-900 group-hover:text-emerald-600 transition-colors">Knowledge Base</h2>
            <p className="text-slate-600 text-base leading-relaxed">
              Manage documents and knowledge sources for your AI agents and workflows.
            </p>
          </a>

          <a href="/playground" className="glass-card p-8 rounded-3xl group block text-left h-full">
            <div className="w-14 h-14 rounded-2xl bg-amber-50 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
              <FlaskConical className="w-7 h-7 text-amber-600" />
            </div>
            <h2 className="text-2xl font-bold mb-3 text-slate-900 group-hover:text-amber-600 transition-colors">Playground</h2>
            <p className="text-slate-600 text-base leading-relaxed">
              Experiment with prompts and models in a real-time interactive environment.
            </p>
          </a>

          <a href="/templates" className="glass-card p-8 rounded-3xl group block text-left h-full">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
              <LayoutGrid className="w-7 h-7 text-blue-600" />
            </div>
            <h2 className="text-2xl font-bold mb-3 text-slate-900 group-hover:text-blue-600 transition-colors">Templates</h2>
            <p className="text-slate-600 text-base leading-relaxed">
              Browse and use pre-built workflow templates to get started quickly.
            </p>
          </a>
        </div>

      </main>

      <footer className="absolute bottom-8 text-sm text-slate-400 font-medium">
        &copy; 2025 Ai2Agent. All rights reserved.
      </footer>
    </div>
  );
}
