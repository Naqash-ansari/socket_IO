"use client";

import { useEffect, useState } from "react";
import { socket } from "../socket";

export default function Home() {
  const [isConnected, setIsConnected] = useState(false);
  const [transport, setTransport] = useState("N/A");
  const [messages, setMessages] = useState<string[]>([]);
  const [input, setInput] = useState("");

  useEffect(() => {
    function onConnect() {
      setIsConnected(true);
      setTransport(socket.io.engine.transport.name);
      socket.io.engine.on("upgrade", (t: any) => setTransport(t.name));
    }
    function onDisconnect() {
      setIsConnected(false);
      setTransport("failed");
    }
    function onWelcome(msg: string) {
      setMessages((prev) => [...prev, msg]);
    }
    function onChat(msg: string) {
      setMessages((prev) => [...prev, msg]);
    }
    function onConnectError(err: any) {
      console.error("connect_error =>", err?.message || err);
    }

    if (socket.connected) onConnect();

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("welcome", onWelcome);
    socket.on("chat", onChat);
    socket.on("connect_error", onConnectError);

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("welcome", onWelcome);
      socket.off("chat", onChat);
      socket.off("connect_error", onConnectError);
    };
  }, []);

  const sendMessage = () => {
    if (input.trim()) {
      socket.emit("chat", input.trim());
      setInput("");
    }
  };

  return (
    <div className="p-6 space-y-4">
      <div>
        <p>Status: {isConnected ? "🟢 connected" : "🔴 disconnected"}</p>
        <p>Transport: {transport}</p>
      </div>

      <div className="border p-4 h-60 overflow-y-auto">
        {messages.map((m, i) => (
          <p key={i}>{m}</p>
        ))}
      </div>

      <div className="flex gap-2">
        <input
          className="border p-2 flex-1"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type message…"
        />
        <button onClick={sendMessage} className="px-4 py-2 bg-blue-600 text-white rounded">
          Send
        </button>
      </div>
    </div>
  );
}
