import { useState } from "react";

export default function ChatBox() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");

  async function sendMessage() {
  if (!input.trim()) return;

  const userMsg = { role: "user", content: input };
  setMessages(prev => [...prev, userMsg]);
  setInput("");

  // Temporary "typing" indicator
  setMessages(prev => [
    ...prev,
    { role: "assistant", content: "Thinking...", loading: true },
  ]);

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: input }), // <-- match backend key (not 'query')
    });
    const data = await res.json();

    // Remove the temporary 'Thinking...' message
    setMessages(prev => prev.filter(m => !m.loading));

    const botMsg = {
      role: "assistant",
      content: data.answer || "No reply",
      sources: data.sources || [],
    };

    setMessages(prev => [...prev, botMsg]);
  } catch (err) {
    console.error(err);
    setMessages(prev => [
      ...prev.filter(m => !m.loading),
      { role: "assistant", content: "Error: could not fetch response." },
    ]);
  }
}

//   async function sendMessage() {
//     if (!input.trim()) return;

//     const userMsg = { role: "user", content: input };
//     setMessages(prev => [...prev, userMsg]); // add only once

//     setInput(""); // clear immediately after sending

//     try {
//       const res = await fetch("/api/chat", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ query: input }),
//       });
//       const data = await res.json();

//       const botMsg = { role: "assistant", content: data.answer || "No reply" };
//       setMessages(prev => [...prev, botMsg]);
//     } catch (err) {
//       console.error(err);
//       setMessages(prev => [
//         ...prev,
//         { role: "assistant", content: "Error: could not fetch response." },
//       ]);
//     }
//   }

  return (
    <div style={{ maxWidth: "600px", margin: "0 auto" }}>
      {/* Chat area */}
      <div style={{ border: "1px solid #ccc", padding: "1rem", height: "400px", overflowY: "auto" }}>
      {messages.map((m, i) => (
  <div key={i} style={{ marginBottom: "0.75rem" }}>
    <b style={{ color: m.role === "user" ? "blue" : "green" }}>
      {m.role}:
    </b>{" "}
    {m.content}

    {/* Show sources if any */}
    {m.sources?.length > 0 && (
      <div style={{ marginTop: "0.25rem", fontSize: "0.85rem", color: "#555" }}>
        <b>Sources:</b>{" "}
        {m.sources.map((s, j) => (
          <div key={j}>
            📄 <i>{s.filename}</i>
            {s.page && ` — page ${s.page}`}
            <br />
            <span style={{ color: "#777" }}>
              {s.snippet?.slice(0, 120)}...
            </span>
          </div>
        ))}
      </div>
    )}
  </div>
))}

        {/* {messages.map((m, i) => (
          <div key={i} style={{ marginBottom: "0.5rem" }}>
            <b style={{ color: m.role === "user" ? "blue" : "green" }}>
              {m.role}:
            </b>{" "}
            {m.content}
          </div>
        ))} */}
      </div>

      {/* Input box */}
      <div style={{ marginTop: "1rem", display: "flex", gap: "0.5rem" }}>
        <input
          style={{ flex: 1, padding: "0.5rem" }}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && sendMessage()}
          placeholder="Type your question..."
        />
        <button onClick={sendMessage} style={{ padding: "0.5rem 1rem" }}>
          Send
        </button>
      </div>
    </div>
  );
}
