"use client";
import styles from "./page.module.css";
import { useState } from "react";

export default function Home() {
  const [message, setMessage] = useState("");
  const [response, setResponse] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [loading, setLoading] = useState(false);
  const [streamResponse, setStreamResponse] = useState("");

  const handleChat = async () => {
    setLoading(true);
    setResponse("");
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      const data = await res.json();
      setResponse(data.response);
    } catch (error) {
      setResponse("Error: " + error.message);
    }
    setLoading(false);
  };

  const handleStreamChat = async () => {
    setStreaming(true);
    setStreamResponse("");
    try {
      const res = await fetch("/api/chat-stream", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message }),
      });

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        const lines = chunk.split("\n");
        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const data = JSON.parse(line.slice(6));
            setStreamResponse((prev) => prev + data.content);
          }
        }
      }
    } catch (error) {
      setStreamResponse("Error: " + error.message);
    }
    setStreaming(false);
  };

  return (
    <div style={pageStyles.container}>
      <h1 style={pageStyles.header}>Chat with AI</h1>
      <div style={pageStyles.chatBox}>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Enter your query..."
          rows={4}
          style={pageStyles.textarea}
        />
        <div style={pageStyles.buttonContainer}>
          <button
            onClick={handleChat}
            style={{
              ...pageStyles.button,
              backgroundColor: loading ? "#f0ad4e" : "#ff9800",
            }}
          >
            {loading ? "Loading..." : "Send"}
          </button>
          <button
            onClick={handleStreamChat}
            style={{
              ...pageStyles.button,
              backgroundColor: streaming ? "#5cb85c" : "#4caf50",
            }}
          >
            {streaming ? "Streaming..." : "Stream"}
          </button>
        </div>
      </div>
      <div style={pageStyles.responseBox}>
        <h3 style={pageStyles.responseHeader}>Response:</h3>
        <div style={pageStyles.responseContent}>{response}</div>
      </div>
      <div style={pageStyles.responseBox}>
        <h3 style={pageStyles.responseHeader}>Streamed Response:</h3>
        <div style={pageStyles.responseContent}>{streamResponse}</div>
      </div>
    </div>
  );
}

const pageStyles = {
  container: {
    fontFamily: "Arial, sans-serif",
    maxWidth: "800px",
    margin: "0 auto",
    padding: "20px",
    backgroundColor: "#f9f9f9",
    borderRadius: "8px",
    boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
  },
  header: {
    textAlign: "center",
    color: "#333",
    marginBottom: "20px",
  },
  chatBox: {
    marginBottom: "20px",
  },
  textarea: {
    width: "100%",
    padding: "10px",
    borderRadius: "4px",
    border: "1px solid #ccc",
    fontSize: "16px",
    marginBottom: "10px",
  },
  buttonContainer: {
    display: "flex",
    justifyContent: "space-between",
  },
  button: {
    padding: "10px 20px",
    color: "#fff",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "16px",
  },
  responseBox: {
    marginTop: "20px",
    padding: "15px",
    backgroundColor: "#fff",
    borderRadius: "4px",
    border: "1px solid #ddd",
    boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
  },
  responseHeader: {
    marginBottom: "10px",
    color: "#555",
  },
  responseContent: {
    whiteSpace: "pre-wrap",
    fontSize: "16px",
    color: "#333",
  },
};