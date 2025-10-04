import { useEffect, useState } from "react";
import ChatBox from "./components/ChatBox";

function App() {
  return (
    <div style={{ padding: "2rem", fontFamily: "sans-serif" }}>
      <h1>AI FAQ Chatbot</h1>
      <ChatBox />
    </div>
  );
}

export default App;