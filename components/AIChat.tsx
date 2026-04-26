"use client";

import { useState } from "react";

export default function AIChat({
  meetingId,
}: {
  meetingId: string;
}) {
  const [messages, setMessages] = useState<
    { role: "user" | "ai"; text: string }[]
  >([]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  // 🚀 SEND FUNCTION
  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMessage = input;

    setMessages((prev) => [
      ...prev,
      { role: "user", text: userMessage },
    ]);

    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        body: JSON.stringify({
          message: userMessage,
          meetingId,
        }),
        headers: {
          "Content-Type": "application/json",
        },
      });

      const data = await res.json();

      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text:
            data.reply ||
            "Sorry, I couldn't generate a response.",
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text: "Error while contacting AI.",
        },
      ]);
    }

    setLoading(false);
  };

  // 🔥 ENTER SUPPORT
  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="mt-10 bg-gray-900 p-6 rounded-2xl shadow-xl border border-gray-800">

      <h2 className="text-xl font-semibold mb-4 text-white">
        AI Assistant
      </h2>

      {/* 💬 CHAT AREA */}
      <div className="max-h-96 overflow-y-auto mb-4 space-y-3 pr-2">
        {messages.length === 0 && (
          <p className="text-gray-500 text-sm">
            Ask anything about this meeting...
          </p>
        )}

        {messages.map((msg, i) => (
          <div
            key={i}
            className={`p-3 rounded-xl text-sm leading-relaxed ${
              msg.role === "user"
                ? "bg-blue-600 text-white ml-auto max-w-[75%]"
                : "bg-gray-800 text-gray-200 max-w-[75%]"
            }`}
          >
            {msg.text}
          </div>
        ))}

        {loading && (
          <div className="text-gray-400 text-sm">
            AI is thinking...
          </div>
        )}
      </div>

      {/* 🧠 INPUT */}
      <div className="flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown} // 🔥 ENTER HIER
          placeholder="Ask about the meeting..."
          className="flex-1 bg-gray-800 text-white px-4 py-2 rounded-xl border border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-600"
        />

        <button
          onClick={sendMessage}
          className="bg-blue-600 px-5 py-2 rounded-xl hover:bg-blue-700 transition"
        >
          Send
        </button>
      </div>
    </div>
  );
}