import { useEffect, useRef, useState, useCallback } from 'react';

// Use relative WebSocket URL to go through Vite proxy
const getWebSocketURL = () => {
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const host = window.location.host;
  return `${protocol}//${host}/ws`;
};

export function useWebSocket() {
  const [isConnected, setIsConnected] = useState(false);
  const ws = useRef<WebSocket | null>(null);
  const listeners = useRef<Map<string, (data: any) => void>>(new Map());

  useEffect(() => {
    const wsUrl = getWebSocketURL();
    console.log('[WebSocket] Connecting to:', wsUrl);
    ws.current = new WebSocket(wsUrl);

    ws.current.onopen = () => {
      setIsConnected(true);
      console.log('[WebSocket] Connected');
    };

    ws.current.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        console.log('[WebSocket] Received:', data.type);
        // Notify all listeners
        listeners.current.forEach(callback => callback(data));
      } catch (error) {
        console.error('[WebSocket] Failed to parse message:', error);
      }
    };

    ws.current.onclose = () => {
      setIsConnected(false);
      console.log('[WebSocket] Disconnected');
    };

    ws.current.onerror = (error) => {
      console.error('[WebSocket] Error:', error);
    };

    return () => {
      ws.current?.close();
    };
  }, []);

  const send = useCallback((data: any) => {
    if (ws.current?.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify(data));
      console.log('[WebSocket] Sent:', data.type);
    } else {
      console.warn('[WebSocket] Cannot send - not connected');
    }
  }, []);

  const onMessage = useCallback((callback: (data: any) => void) => {
    const id = Math.random().toString(36);
    listeners.current.set(id, callback);
    return () => listeners.current.delete(id);
  }, []);

  return { isConnected, send, onMessage };
}
