import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

export interface ExecutionStatusMessage {
    type: 'STEP_STARTED' | 'STEP_COMPLETED' | 'STEP_FAILED' | 'WORKFLOW_COMPLETED' | 'WORKFLOW_FAILED';
    executionId: string;
    stepId: string;
    stepType: string;
    status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED' | 'SKIPPED' | 'WAITING_FOR_APPROVAL';
    output?: any;
    error?: string;
    timestamp: number;
}

export class WorkflowWebSocket {
    private client: Client | null = null;
    private executionId: string | null = null;
    private onMessageCallback: ((message: ExecutionStatusMessage) => void) | null = null;

    connect(executionId: string, onMessage: (message: ExecutionStatusMessage) => void) {
        this.executionId = executionId;
        this.onMessageCallback = onMessage;

        this.client = new Client({
            webSocketFactory: () => new SockJS('http://localhost:8080/ws'),
            debug: (str) => console.log('STOMP:', str),
            reconnectDelay: 5000,
            heartbeatIncoming: 4000,
            heartbeatOutgoing: 4000,
        });

        this.client.onConnect = () => {
            console.log('✅ WebSocket CONNECTED for execution:', executionId);

            if (this.client && this.executionId) {
                const topic = `/topic/workflow/${this.executionId}`;
                console.log('📡 Subscribing to topic:', topic);

                this.client.subscribe(topic, (message) => {
                    const statusMessage: ExecutionStatusMessage = JSON.parse(message.body);
                    console.log('📨 Received status message:', statusMessage);

                    if (this.onMessageCallback) {
                        this.onMessageCallback(statusMessage);
                    }
                });

                console.log('✅ Successfully subscribed to topic');
            }
        };

        this.client.onStompError = (frame) => {
            console.error('STOMP error:', frame);
        };

        this.client.activate();
    }

    disconnect() {
        if (this.client) {
            this.client.deactivate();
            this.client = null;
            this.executionId = null;
            this.onMessageCallback = null;
            console.log('WebSocket disconnected');
        }
    }
}
