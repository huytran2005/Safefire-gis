export type RealtimeHandler<T = unknown> = (payload: T) => void;

export function createRealtimeClient(url: string) {
  let socket: WebSocket | null = null;

  return {
    connect(onMessage: RealtimeHandler) {
      if (typeof window === "undefined") return;
      socket = new WebSocket(url);
      socket.onmessage = (event) => {
        try {
          onMessage(JSON.parse(event.data));
        } catch {
          onMessage(event.data);
        }
      };
    },
    disconnect() {
      socket?.close();
      socket = null;
    },
  };
}
