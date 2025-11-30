import { User, Bot } from "lucide-react";
import ReactMarkdown from "react-markdown";
import WorkflowExecutionMessage from "./WorkflowExecutionMessage";

interface ChatMessageProps {
    role: "user" | "ai" | "workflow";
    content: string;
    workflowExecution?: {
        executionId: string;
        workflowId: string;
        workflowName: string;
    };
}

export default function ChatMessage({ role, content, workflowExecution }: ChatMessageProps) {
    const isUser = role === "user";
    const isWorkflow = role === "workflow";

    return (
        <div className={`flex gap-4 ${isUser ? "flex-row-reverse" : "flex-row"} animate-fade-in group`}>
            {/* Avatar */}
            <div className={`
                w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm transition-transform group-hover:scale-105
                ${isUser ? "bg-indigo-600 text-white" : "bg-white border border-slate-100 text-indigo-600"}
                ${isWorkflow ? "bg-slate-50 text-slate-400 border border-slate-100" : ""}
            `}>
                {isUser ? <User size={16} /> : <Bot size={18} />}
            </div>

            {/* Message Bubble */}
            <div className={`flex flex-col max-w-[85%] ${isUser ? "items-end" : "items-start"}`}>
                <div className={`
                    px-6 py-4 rounded-2xl shadow-sm text-[15px] leading-relaxed
                    ${isUser
                        ? "bg-indigo-600 text-white rounded-tr-sm"
                        : "bg-white border border-slate-100 text-slate-700 rounded-tl-sm shadow-slate-100"
                    }
                    ${isWorkflow ? "w-full p-0 bg-transparent border-none shadow-none" : ""}
                `}>
                    {isWorkflow && workflowExecution ? (
                        <WorkflowExecutionMessage
                            executionId={workflowExecution.executionId}
                            workflowId={workflowExecution.workflowId}
                            workflowName={workflowExecution.workflowName}
                        />
                    ) : (
                        isUser ? (
                            <div className="whitespace-pre-wrap font-medium">{content}</div>
                        ) : (
                            <div className="prose prose-slate prose-sm max-w-none dark:prose-invert prose-p:leading-relaxed prose-pre:bg-slate-50 prose-pre:border prose-pre:border-slate-100">
                                <ReactMarkdown>{content}</ReactMarkdown>
                            </div>
                        )
                    )}
                </div>
            </div>
        </div>
    );
}
