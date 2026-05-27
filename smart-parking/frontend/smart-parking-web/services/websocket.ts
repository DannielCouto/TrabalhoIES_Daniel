export async function connectWebSocket(onMessage: (data: any) => void) {
  if (typeof window === "undefined") return null;

  const SockJS = (await import("sockjs-client")).default;
  const stomp = await import("@stomp/stompjs");
  const Client = stomp.Client;

  const client = new Client({
    webSocketFactory: () => new SockJS("http://localhost:8080/ws"),

    reconnectDelay: 5000,

    onConnect: () => {
      console.log("WebSocket connected");

      client.subscribe("/topic/parking", (message: any) => {
        const data = JSON.parse(message.body);
        onMessage(data);
      });
    },
  });

  client.activate();

  return client as any;
}