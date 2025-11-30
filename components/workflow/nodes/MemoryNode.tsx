import React, { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { MemoryNodeData } from '../../../types/workflow';
import { Database, Search, Save } from 'lucide-react';

const MemoryNode = ({ data, selected }: NodeProps<MemoryNodeData>) => {
    const isWrite = data.config?.action === 'WRITE';

    return (
        <div
            className={`relative min-w-[180px] rounded-lg border bg-card p-3 shadow-sm transition-all ${selected ? 'border-primary ring-1 ring-primary' : 'border-border hover:border-primary/50'
                }`}
        >
            {/* Header */}
            <div className="mb-2 flex items-center gap-2 border-b border-border pb-2">
                <div className={`flex h-6 w-6 items-center justify-center rounded bg-purple-100 text-purple-600`}>
                    <Database size={14} />
                </div>
                <div className="text-sm font-medium text-foreground">Memory</div>
                <div className="ml-auto text-[10px] font-medium text-muted-foreground">
                    {isWrite ? 'WRITE' : 'READ'}
                </div>
            </div>

            {/* Content */}
            <div className="space-y-1 text-xs text-muted-foreground">
                {isWrite ? (
                    <div className="flex items-center gap-1">
                        <Save size={10} />
                        <span className="truncate max-w-[120px]">
                            {data.config?.content || 'No content set'}
                        </span>
                    </div>
                ) : (
                    <div className="flex items-center gap-1">
                        <Search size={10} />
                        <span className="truncate max-w-[120px]">
                            {data.config?.query || 'No query set'}
                        </span>
                    </div>
                )}
            </div>

            {/* Handles */}
            <Handle
                type="target"
                position={Position.Left}
                className="!h-2 !w-2 !border-2 !border-background !bg-muted-foreground"
            />
            <Handle
                type="source"
                position={Position.Right}
                className="!h-2 !w-2 !border-2 !border-background !bg-muted-foreground"
            />
        </div>
    );
};

export default memo(MemoryNode);
