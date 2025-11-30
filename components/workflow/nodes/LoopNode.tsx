import React from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { RotateCcw, X, Play, Pause, CheckCircle, AlertCircle } from 'lucide-react';
import { useState } from 'react';

interface LoopNodeData {
  label: string;
  loopType: 'while' | 'forEach' | 'for';
  condition?: string;
  loopVariable?: string;
  maxIterations?: number;
  loopBody: string[];
  executionResult?: {
    status: 'COMPLETED' | 'FAILED' | 'SKIPPED' | 'RUNNING';
    output?: any;
    error?: string;
  };
  onEdit?: (nodeId: string) => void;
  onDelete?: (nodeId: string) => void;
}

export const LoopNode: React.FC<NodeProps<LoopNodeData>> = ({ id, data, selected }) => {
  const [showResult, setShowResult] = useState(false);

  const handleEdit = () => {
    data.onEdit?.(id);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    data.onDelete?.(id);
  };

  const getLoopTypeLabel = (type: string) => {
    switch (type) {
      case 'while':
        return 'WHILE 循环';
      case 'forEach':
        return 'FOR EACH 循环';
      case 'for':
        return 'FOR 循环';
      default:
        return 'LOOP 循环';
    }
  };

  const getLoopTypeColor = (type: string) => {
    switch (type) {
      case 'while':
        return 'from-orange-600 to-orange-700';
      case 'forEach':
        return 'from-blue-600 to-blue-700';
      case 'for':
        return 'from-green-600 to-green-700';
      default:
        return 'from-gray-600 to-gray-700';
    }
  };

  const getLoopConfigText = () => {
    switch (data.loopType) {
      case 'while':
        return data.condition || '点击设置循环条件...';
      case 'forEach':
        return data.loopVariable ? `遍历: {{${data.loopVariable}}}` : '点击设置遍历变量...';
      case 'for':
        return data.condition ? `循环次数: ${data.condition}` : '点击设置循环次数...';
      default:
        return '点击配置循环...';
    }
  };

  return (
    <div
      className={`
        relative bg-white/90 backdrop-blur-sm
        rounded-xl shadow-sm border-2 transition-all duration-200
        ${data.executionResult?.status === 'RUNNING' ? 'border-blue-500 ring-2 ring-blue-200 shadow-lg shadow-blue-500/20' : ''}
        ${data.executionResult?.status === 'COMPLETED' ? 'border-green-500 ring-2 ring-green-200 shadow-lg shadow-green-500/20' : ''}
        ${data.executionResult?.status === 'FAILED' ? 'border-red-500 ring-2 ring-red-200 shadow-lg shadow-red-500/20' : ''}
        ${selected && !data.executionResult?.status
          ? 'border-orange-400 ring-2 ring-orange-200 ring-offset-2 shadow-md'
          : (!data.executionResult?.status ? 'border-orange-200 hover:border-orange-300' : '')
        }
        min-w-[220px] max-w-[280px]
      `}
    >
      {/* Input Handles */}
      <Handle
        type="target"
        position={Position.Top}
        className="w-3 h-3 bg-white border-2 border-slate-400 hover:border-orange-500 transition-colors"
      />
      <Handle
        type="target"
        position={Position.Left}
        id="left"
        style={{ top: '50%' }}
        className="w-3 h-3 bg-white border-2 border-slate-400 hover:border-orange-500 transition-colors"
      />
      <Handle
        type="target"
        position={Position.Right}
        id="right"
        style={{ top: '50%' }}
        className="w-3 h-3 bg-white border-2 border-slate-400 hover:border-orange-500 transition-colors"
      />

      {/* 节点头部 */}
      <div className="flex items-center justify-between p-3 border-b border-orange-100 bg-orange-50 rounded-t-xl">
        <div className="flex items-center space-x-2">
          <RotateCcw className="w-4 h-4 text-orange-600" />
          <span className="font-semibold text-sm text-orange-900">循环 (Loop)</span>
        </div>
        {selected && (
          <button
            onClick={handleDelete}
            className="p-1 hover:bg-black/5 rounded transition-colors text-orange-400 hover:text-red-500"
            title="删除节点"
          >
            <X className="w-3 h-3" />
          </button>
        )}
      </div>

      {/* 循环配置 */}
      <div
        className="p-3 cursor-pointer group"
        onClick={handleEdit}
        title="点击编辑循环配置"
      >
        <div className="text-xs text-slate-500 mb-1 font-medium">
          {data.loopType === 'while' ? '循环条件:' :
            data.loopType === 'forEach' ? '遍历变量:' : '循环次数:'}
        </div>
        <div className="text-sm font-mono bg-orange-50/50 border border-orange-100 rounded-lg p-2 truncate text-slate-700 group-hover:border-orange-300 group-hover:bg-orange-50 transition-all">
          {getLoopConfigText()}
        </div>
      </div>

      {/* 循环信息 */}
      <div className="p-3 border-t border-orange-100 space-y-2 bg-white/50">
        {/* 最大迭代次数 */}
        {data.maxIterations && (
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">最大迭代:</span>
            <span className="text-xs font-semibold text-slate-700">{data.maxIterations}</span>
          </div>
        )}

        {/* 循环体步骤数 */}
        <div className="flex items-center justify-between">
          <span className="text-xs text-slate-500">循环体步骤:</span>
          <span className="text-xs font-semibold text-slate-700">
            {data.loopBody?.length || 0} 个
          </span>
        </div>

        {/* 循环状态指示 */}
        <div className="flex items-center space-x-2">
          <Play className="w-3 h-3 text-green-500" />
          <span className="text-xs text-slate-500">就绪</span>
          {data.maxIterations && (
            <>
              <Pause className="w-3 h-3 text-orange-400 ml-2" />
              <span className="text-xs text-slate-500">限制</span>
            </>
          )}
        </div>
      </div>

      {/* Execution Result Indicator */}
      {data.executionResult && (
        <div className="px-3 pb-3 border-t border-orange-100 pt-2">
          <div
            className={`
              flex items - center justify - between p - 2 rounded - lg cursor - pointer transition - colors border
              ${data.executionResult.status === 'COMPLETED' ? 'bg-green-50 border-green-100 text-green-700 hover:bg-green-100' :
                data.executionResult.status === 'FAILED' ? 'bg-red-50 border-red-100 text-red-700 hover:bg-red-100' :
                  'bg-slate-50 border-slate-100 text-slate-600 hover:bg-slate-100'
              }
  `}
            onClick={(e) => {
              e.stopPropagation();
              setShowResult(!showResult);
            }}
          >
            <div className="flex items-center space-x-2">
              {data.executionResult.status === 'COMPLETED' ? <CheckCircle className="w-3 h-3" /> :
                data.executionResult.status === 'FAILED' ? <AlertCircle className="w-3 h-3" /> :
                  <Play className="w-3 h-3" />}
              <span className="text-xs font-semibold">
                {data.executionResult.status === 'COMPLETED' ? 'Loop Done' :
                  data.executionResult.status === 'FAILED' ? 'Failed' : 'Skipped'}
              </span>
            </div>
            <span className="text-[10px] opacity-70">
              {showResult ? 'Hide' : 'Show'}
            </span>
          </div>

          {showResult && (
            <div className="mt-2 text-xs font-mono bg-slate-800 text-slate-200 p-3 rounded-lg overflow-x-auto max-h-32 scrollbar-thin shadow-inner">
              {data.executionResult.error ? (
                <span className="text-red-300">{data.executionResult.error}</span>
              ) : (
                <pre className="whitespace-pre-wrap">
                  {typeof data.executionResult.output === 'object'
                    ? JSON.stringify(data.executionResult.output, null, 2)
                    : String(data.executionResult.output || 'Loop completed')}
                </pre>
              )}
            </div>
          )}
        </div>
      )}

      {/* 输出连接点 - 循环体 */}
      <Handle
        type="source"
        position={Position.Right}
        id="body"
        className="w-3 h-3 bg-blue-400 border-2 border-white shadow-sm hover:scale-125 transition-transform"
        title="循环体 (Loop Body)"
        style={{ top: '50%', right: '-6px' }}
      />

      {/* 输出连接点 - 下一步 */}
      <Handle
        type="source"
        position={Position.Bottom}
        id="next"
        className="w-3 h-3 bg-white border-2 border-slate-400 hover:border-orange-500 transition-colors"
        title="下一步 (Next Step)"
      />

      {/* 循环指示器 */}
      <div className="absolute -right-8 top-1/2 transform -translate-y-1/2 pointer-events-none opacity-50">
        <div className="flex flex-col items-center space-y-1">
          <div className="w-6 h-6 rounded-full border-2 border-orange-300 flex items-center justify-center bg-white/50">
            <RotateCcw className="w-3 h-3 text-orange-400" />
          </div>
          <div className="w-0.5 h-8 bg-orange-200"></div>
          <div className="w-0.5 h-8 bg-orange-200"></div>
        </div>
      </div>

      {/* 选中时的边框光效 */}
      {selected && (
        <div className="absolute inset-0 rounded-xl border-2 border-orange-400 pointer-events-none" />
      )}
    </div>
  );
};