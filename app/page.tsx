import Image from "next/image";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8 sm:p-20 relative overflow-hidden">
      {/* Background Gradients */}
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-[120px]" />

      <main className="flex flex-col gap-8 items-center text-center z-10 max-w-4xl w-full">
        <div className="animate-fade-in space-y-4">
          <h1 className="text-6xl sm:text-7xl font-bold tracking-tight">
            Ai<span className="text-gradient">2</span>Agent
          </h1>
          <p className="text-xl sm:text-2xl text-gray-400 max-w-2xl mx-auto">
            Orchestrate intelligent workflows and converse with advanced AI agents in one unified platform.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full mt-12 animate-fade-in" style={{ animationDelay: "0.2s" }}>
          <a href="/workflows" className="glass-panel p-8 rounded-2xl hover:bg-white/5 transition-colors cursor-pointer group block">
            <h2 className="text-2xl font-semibold mb-3 group-hover:text-blue-400 transition-colors">AI Workflows &rarr;</h2>
            <p className="text-gray-400">
              Design and execute complex task sequences with our visual workflow engine.
            </p>
          </a>

          <a href="/chat" className="glass-panel p-8 rounded-2xl hover:bg-white/5 transition-colors cursor-pointer group block">
            <h2 className="text-2xl font-semibold mb-3 group-hover:text-purple-400 transition-colors">AI Chat &rarr;</h2>
            <p className="text-gray-400">
              Engage in deep, context-aware conversations with specialized AI assistants.
            </p>
          </a>
        </div>

        <div className="mt-16 flex gap-4 animate-fade-in" style={{ animationDelay: "0.4s" }}>
          <button className="px-8 py-3 rounded-full bg-white text-black font-semibold hover:bg-gray-200 transition-colors">
            Get Started
          </button>
          <button className="px-8 py-3 rounded-full glass-panel font-semibold hover:bg-white/10 transition-colors">
            Documentation
          </button>
        </div>
      </main>

      <footer className="absolute bottom-8 text-sm text-gray-600">
        &copy; 2025 Ai2Agent. All rights reserved.
      </footer>
    </div>
  );
}
