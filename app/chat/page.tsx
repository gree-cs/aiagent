"use client";

import { useState, useEffect, useRef } from "react";
import { api } from "@/lib/api";
import ConversationSidebar from "@/components/chat/ConversationSidebar";
import WorkflowSelector from "@/components/chat/WorkflowSelector";
import ToolSelector from "@/components/chat/ToolSelector";
import KnowledgeBasePanel from "@/components/chat/KnowledgeBasePanel";
import ChatMessage from "@/components/chat/ChatMessage";
import { SendHorizontal, Sparkles, ArrowUp } from "lucide-react";

import { parseCommand } from "@/lib/commandParser";

interface Message {
    role: "user" | "ai" | "workflow";
    content: string;
    workflowExecution?: {
        executionId: string;
        workflowId: string;
        workflowName: string;
    };
}

export default function ChatPage() {
    const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
    const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [showWorkflowSelector, setShowWorkflowSelector] = useState(false);

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    // Auto-scroll to bottom
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // Auto-resize textarea
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = "auto";
            textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
        }
    }, [input]);

    // Load conversation messages when switching conversations
    useEffect(() => {
        if (!currentConversationId) {
            setMessages([{ role: "ai", content: "Hello! I am your AI assistant. How can I help you today?" }]);
            return;
        }

        loadConversationMessages(currentConversationId);
    }, [currentConversationId]);

    const loadConversationMessages = async (conversationId: string) => {
        try {
            const data = await api.get(`/api/conversations/${conversationId}/messages`);
            if (data && data.length > 0) {
                setMessages(data.map((msg: any) => ({
                    role: msg.role,
                    content: msg.content
                })));
            } else {
                setMessages([{ role: "ai", content: "Hello! I am your AI assistant. How can I help you today?" }]);
            }
        } catch (error) {
            console.error("Failed to load messages", error);
        }
    };

    const handleNewConversation = async () => {
        try {
            const newConv = await api.post("/api/conversations", { title: "New Chat" });
            setCurrentConversationId(newConv.id);
        } catch (error) {
            console.error("Failed to create conversation", error);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const value = e.target.value;
        setInput(value);
        const parsed = parseCommand(value);
        if (parsed.type === 'run') {
            setShowWorkflowSelector(true);
        } else {
            setShowWorkflowSelector(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    const handleWorkflowSelect = async (workflow: any) => {
        setShowWorkflowSelector(false);
        setInput('');

        // Ensure we have a conversation
        let conversationId = currentConversationId;
        if (!conversationId) {
            const newConv = await api.post("/api/conversations", { title: "New Chat" });
            conversationId = newConv.id;
            setCurrentConversationId(conversationId);
        }

        // Add user command message
        const userMessage = { role: "user" as const, content: `/run ${workflow.name}` };
        setMessages((prev) => [...prev, userMessage]);

        try {
            // Execute workflow
            const response = await api.post("/api/chat/execute-workflow", {
                conversationId,
                workflowId: workflow.id
            });

            // Add workflow execution message
            setMessages((prev) => [...prev, {
                role: "workflow" as const,
                content: "",
                workflowExecution: {
                    executionId: response.executionId,
                    workflowId: workflow.id,
                    workflowName: response.workflowName
                }
            }]);
        } catch (error) {
            console.error("Failed to execute workflow", error);
            setMessages((prev) => [...prev, {
                role: "ai" as const,
                content: "Sorry, I failed to execute the workflow."
            }]);
        }
    };

    const sendMessage = async () => {
        if (!input.trim() || loading) return;

        // Ensure we have a conversation
        let conversationId = currentConversationId;
        if (!conversationId) {
            const newConv = await api.post("/api/conversations", { title: "New Chat" });
            conversationId = newConv.id;
            setCurrentConversationId(conversationId);
        }

        const userMessage = { role: "user" as const, content: input };
        setMessages((prev) => [...prev, userMessage]);
        setInput("");
        setLoading(true);

        // Add placeholder for AI response
        setMessages((prev) => [...prev, { role: "ai", content: "" }]);

        try {
            const reader = await api.postStream("/api/chat/stream", {
                message: userMessage.content,
                sessionId: conversationId,
                agentId: selectedAgentId // Pass selected agent ID
            });

            if (!reader) return;

            const decoder = new TextDecoder();
            let aiContent = "";

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                const chunk = decoder.decode(value, { stream: true });
                const lines = chunk.split("\n");

                for (const line of lines) {
                    if (line.startsWith("data:")) {
                        const text = line.replace("data:", "");
                        const content = text.startsWith(" ") ? text.slice(1) : text;

                        if (content.trim() === "[DONE]") continue;

                        aiContent += content;
                        setMessages((prev) => {
                            const newMessages = [...prev];
                            newMessages[newMessages.length - 1] = { role: "ai", content: aiContent };
                            return newMessages;
                        });
                    }
                }
            }
        } catch (error) {
            console.error("Error sending message:", error);
            setMessages((prev) => {
                const newMessages = [...prev];
                newMessages[newMessages.length - 1] = { role: "ai", content: "Sorry, I encountered an error." };
                return newMessages;
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex bg-[#fcfcfc] text-slate-900 font-sans">
            {/* Sidebar */}
            <ConversationSidebar
                currentConversationId={currentConversationId}
                onSelectConversation={setCurrentConversationId}
                onNewConversation={handleNewConversation}
                selectedAgentId={selectedAgentId}
                onSelectAgent={setSelectedAgentId}
            />

            {/* Main Chat Area */}
            <div className="flex-1 flex flex-col h-screen relative">
                {/* Header */}
                <header className="px-8 py-4 flex justify-between items-center bg-white/50 backdrop-blur-sm sticky top-0 z-10">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-indigo-50 rounded-xl text-indigo-600">
                            <Sparkles size={18} />
                        </div>
                        <div>
                            <h1 className="text-base font-semibold text-slate-800">Ai2Agent Chat</h1>
                            <p className="text-xs text-slate-400">Powered by Gemini 1.5 Pro</p>
                        </div>
                    </div>
                    <a href="/" className="text-sm font-medium text-slate-400 hover:text-indigo-600 transition-colors">Back to Home</a>
                </header>

                {/* Tool Selector */}
                <div className="px-8 py-2 space-y-2">
                    <ToolSelector conversationId={currentConversationId} />
                    <KnowledgeBasePanel conversationId={currentConversationId} />
                </div>

                {/* Messages */}
                <main className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-6 scroll-smooth">
                    <div className="max-w-3xl mx-auto space-y-8 pb-4">
                        {messages.map((msg, idx) => (
                            <ChatMessage
                                key={idx}
                                role={msg.role}
                                content={msg.content}
                                workflowExecution={msg.workflowExecution}
                            />
                        ))}
                        {loading && messages[messages.length - 1]?.role !== 'ai' && (
                            <div className="flex gap-4 animate-fade-in">
                                <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center shrink-0 shadow-sm text-white">
                                    <Sparkles size={14} />
                                </div>
                                <div className="bg-white border border-slate-100 px-5 py-3.5 rounded-2xl rounded-tl-none shadow-sm text-slate-500 text-sm flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0s' }}></span>
                                    <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                                    <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>
                </main>

                {/* Input Area */}
                <div className="p-6 pb-8">
                    <div className="max-w-3xl mx-auto relative">
                        <WorkflowSelector
                            show={showWorkflowSelector}
                            filter={parseCommand(input).workflowName || ""}
                            onSelect={handleWorkflowSelect}
                        />
                        <div className="relative bg-white rounded-3xl shadow-lg shadow-slate-200/50 border border-slate-100 focus-within:ring-2 focus-within:ring-indigo-100 focus-within:border-indigo-200 transition-all">
                            <textarea
                                ref={textareaRef}
                                value={input}
                                onChange={handleInputChange}
                                onKeyDown={handleKeyDown}
                                placeholder="Message Ai2Agent..."
                                className="w-full bg-transparent border-none rounded-3xl px-6 py-4 pr-14 focus:ring-0 resize-none max-h-[200px] min-h-[60px] text-slate-700 placeholder-slate-400 text-base leading-relaxed"
                                rows={1}
                            />
                            <button
                                onClick={sendMessage}
                                disabled={loading || !input.trim()}
                                className="absolute right-2 bottom-2 p-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg active:scale-95"
                            >
                                <ArrowUp size={20} strokeWidth={2.5} />
                            </button>
                        </div>
                        <div className="text-center mt-3">
                            <p className="text-[10px] text-slate-400 font-medium tracking-wide uppercase">
                                Ai2Agent can make mistakes. Check important info.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
