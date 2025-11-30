"use client";

import React, { memo } from "react";
import { Handle, Position, NodeProps } from "reactflow";
import { ErrorHandlingConfig, WorkflowNodeData } from "@/types/workflow";
import { AlertTriangle } from "lucide-react";

type ErrorHandlerNodeData = WorkflowNodeData & {
  errorHandling?: ErrorHandlingConfig;
};

const ErrorHandlerNode: React.FC<NodeProps<ErrorHandlerNodeData>> = ({ id, data, isConnectable }) => {
  const hasErrorHandling = data.errorHandling?.enabled;

  return (
    <div className="glass-panel rounded-lg shadow-md min-w-[200px] border-2 border-transparent hover:border-blue-500 transition-all duration-200">
      <div className="flex items-center justify-between p-3 bg-gradient-to-r from-red-600 to-red-800 text-white rounded-t-lg">
        <h3 className="text-sm font-bold">Error Handler</h3>
        {hasErrorHandling && (
          <div title="Error Handling Enabled">
            <AlertTriangle size={16} className="text-yellow-300" />
          </div>
        )}
      </div>
      <div className="p-3 text-sm text-gray-300">
        <p className="mb-2">Wraps and adds error handling to a step.</p>
        {/* Display basic config for now, full panel in PropertyPanel */}
        {hasErrorHandling && (
          <div className="text-xs text-gray-400 mt-2">
            <p>Retries: {data.errorHandling?.maxRetries}</p>
            <p>Delay: {data.errorHandling?.initialDelayMillis}ms</p>
          </div>
        )}
      </div>

      {/* This node will typically have a single input for the step to wrap, and outputs matching the wrapped step */}
      <Handle type="target" position={Position.Left} isConnectable={isConnectable} id="in" />
      <Handle type="source" position={Position.Right} isConnectable={isConnectable} id="out" />
    </div>
  );
};

export default memo(ErrorHandlerNode);
