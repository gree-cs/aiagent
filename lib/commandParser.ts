// lib/commandParser.ts
export interface ParsedCommand {
    type: 'run' | 'message';
    workflowName?: string;
    rawMessage: string;
}

export function parseCommand(input: string): ParsedCommand {
    const trimmed = input.trim();

    // Match /run with or without space after it
    if (trimmed === '/run' || trimmed.startsWith('/run ')) {
        const workflowName = trimmed.length > 4 ? trimmed.substring(5).trim() : '';
        return {
            type: 'run',
            workflowName,
            rawMessage: input
        };
    }

    return {
        type: 'message',
        rawMessage: input
    };
}
