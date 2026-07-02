import { WebSocketServer, WebSocket } from 'ws';
import type { GameEvent } from '@lastoor/shared';
import type { Server } from 'http';

let wss: WebSocketServer | null = null;
const clients = new Set<WebSocket>();

/**
 * Initialize WebSocket server attached to HTTP server (for production)
 */
export function initWebSocketWithServer(server: Server): WebSocketServer {
  wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws) => {
    console.log('WebSocket client connected');
    clients.add(ws);

    ws.on('close', () => {
      console.log('WebSocket client disconnected');
      clients.delete(ws);
    });

    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
      clients.delete(ws);
    });

    ws.send(
      JSON.stringify({
        type: 'CONNECTED',
        message: 'Connected to LASTOOR game server',
      })
    );
  });

  console.log('WebSocket server attached to HTTP server at /ws');
  return wss;
}

/**
 * Initialize WebSocket server on separate port (for local development)
 */
export function initWebSocket(port: number): WebSocketServer {
  wss = new WebSocketServer({ port });

  wss.on('connection', (ws) => {
    console.log('WebSocket client connected');
    clients.add(ws);

    ws.on('close', () => {
      console.log('WebSocket client disconnected');
      clients.delete(ws);
    });

    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
      clients.delete(ws);
    });

    ws.send(
      JSON.stringify({
        type: 'CONNECTED',
        message: 'Connected to LASTOOR game server',
      })
    );
  });

  console.log(`WebSocket server listening on port ${port}`);
  return wss;
}

/**
 * Broadcast message to all connected clients
 */
export function broadcast(channel: string, event: GameEvent): void {
  if (!wss) return;

  const message = JSON.stringify({
    channel,
    event,
  });

  clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
}

/**
 * Get connected client count
 */
export function getClientCount(): number {
  return clients.size;
}

/**
 * Close WebSocket server
 */
export function closeWebSocket(): void {
  if (wss) {
    wss.close();
    wss = null;
  }
}
