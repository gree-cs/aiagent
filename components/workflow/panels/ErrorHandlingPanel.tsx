"use client";

import React from 'react';
import { ErrorHandlingConfig } from '@/types/workflow';

interface ErrorHandlingPanelProps {
  config: ErrorHandlingConfig;
  onUpdate: (newConfig: ErrorHandlingConfig) => void;
}

const ErrorHandlingPanel: React.FC<ErrorHandlingPanelProps> = ({ config, onUpdate }) => {
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;

    onUpdate({
      ...config,
      [name]: type === 'checkbox' ? checked : (['maxRetries', 'initialDelayMillis', 'failureThreshold', 'resetTimeoutMillis'].includes(name) ? parseInt(value, 10) : value),
    });
  };

  return (
    <div className="flex flex-col gap-3 p-4 rounded-lg bg-gray-800/50 border border-white/10">
      <h4 className="text-md font-semibold text-gray-200">Error Handling</h4>
      <div className="flex items-center space-x-2">
        <input
          type="checkbox"
          id="errorHandlingEnabled"
          name="enabled"
          checked={config.enabled}
          onChange={handleInputChange}
          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-600 rounded bg-gray-700"
        />
        <label htmlFor="errorHandlingEnabled" className="text-sm text-gray-300">Enable Error Handling</label>
      </div>

      {config.enabled && (
        <div className="flex flex-col gap-3 mt-2">
          <div>
            <label htmlFor="maxRetries" className="text-sm text-gray-400 mb-1 block">Max Retries</label>
            <input
              type="number"
              id="maxRetries"
              name="maxRetries"
              value={config.maxRetries}
              onChange={handleInputChange}
              min="0"
              className="w-full px-3 py-2 bg-white/5 rounded-lg border border-white/10 focus:border-blue-500 outline-none"
            />
          </div>
          <div>
            <label htmlFor="initialDelayMillis" className="text-sm text-gray-400 mb-1 block">Initial Delay (ms)</label>
            <input
              type="number"
              id="initialDelayMillis"
              name="initialDelayMillis"
              value={config.initialDelayMillis}
              onChange={handleInputChange}
              min="0"
              className="w-full px-3 py-2 bg-white/5 rounded-lg border border-white/10 focus:border-blue-500 outline-none"
            />
          </div>

          <div className="border-t border-white/10 pt-3 mt-1">
            <h5 className="text-sm font-semibold text-gray-300 mb-2">Advanced Options</h5>

            <div className="flex items-center space-x-2 mb-3">
              <input
                type="checkbox"
                id="circuitBreakerEnabled"
                name="circuitBreakerEnabled"
                checked={config.circuitBreakerEnabled || false}
                onChange={handleInputChange}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-600 rounded bg-gray-700"
              />
              <label htmlFor="circuitBreakerEnabled" className="text-sm text-gray-300">Enable Circuit Breaker</label>
            </div>

            {config.circuitBreakerEnabled && (
              <div className="pl-4 border-l-2 border-white/10 mb-3 space-y-3">
                <div>
                  <label htmlFor="failureThreshold" className="text-sm text-gray-400 mb-1 block">Failure Threshold</label>
                  <input
                    type="number"
                    id="failureThreshold"
                    name="failureThreshold"
                    value={config.failureThreshold || 3}
                    onChange={handleInputChange}
                    min="1"
                    className="w-full px-3 py-2 bg-white/5 rounded-lg border border-white/10 focus:border-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="resetTimeoutMillis" className="text-sm text-gray-400 mb-1 block">Reset Timeout (ms)</label>
                  <input
                    type="number"
                    id="resetTimeoutMillis"
                    name="resetTimeoutMillis"
                    value={config.resetTimeoutMillis || 10000}
                    onChange={handleInputChange}
                    min="0"
                    className="w-full px-3 py-2 bg-white/5 rounded-lg border border-white/10 focus:border-blue-500 outline-none"
                  />
                </div>
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label htmlFor="retryableExceptions" className="text-sm text-gray-400 mb-1 block">Retryable Exceptions (comma separated)</label>
                <input
                  type="text"
                  id="retryableExceptions"
                  name="retryableExceptions"
                  value={Array.isArray(config.retryableExceptions) ? config.retryableExceptions.join(', ') : (config.retryableExceptions || '')}
                  onChange={(e) => onUpdate({ ...config, retryableExceptions: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
                  placeholder="java.io.IOException, ..."
                  className="w-full px-3 py-2 bg-white/5 rounded-lg border border-white/10 focus:border-blue-500 outline-none text-xs font-mono"
                />
              </div>
              <div>
                <label htmlFor="ignoreExceptions" className="text-sm text-gray-400 mb-1 block">Ignore Exceptions (comma separated)</label>
                <input
                  type="text"
                  id="ignoreExceptions"
                  name="ignoreExceptions"
                  value={Array.isArray(config.ignoreExceptions) ? config.ignoreExceptions.join(', ') : (config.ignoreExceptions || '')}
                  onChange={(e) => onUpdate({ ...config, ignoreExceptions: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
                  placeholder="java.lang.IllegalArgumentException, ..."
                  className="w-full px-3 py-2 bg-white/5 rounded-lg border border-white/10 focus:border-blue-500 outline-none text-xs font-mono"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ErrorHandlingPanel;
