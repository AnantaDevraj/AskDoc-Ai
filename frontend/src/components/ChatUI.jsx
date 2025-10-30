import React, { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";

export default function ChatUI() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [files, setFiles] = useState([]);
  const [dragOver, setDragOver] = useState(false);
  const [status, setStatus] = useState("");
  const fileInputRef = useRef(null);
  const scrollRef = useRef(null);

  const NODE_BASE_URL = "http://localhost:4000"; // Node backend

  // Scroll to bottom when messages change
  useEffect(() => {
    if (!scrollRef.current) return;
    // small timeout ensures rendering completed
    setTimeout(() => {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth",
      });
    }, 60);
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim()) return;
    const userMsg = { id: Date.now(), from: "user", text: input };
    setMessages((prev) => [...prev, userMsg]);
    const question = input;
    setInput("");

    try {
      setStatus("Thinking...");
      const res = await axios.post(`${NODE_BASE_URL}/api/ask`, { question });
      const botMsg = {
        id: Date.now() + 1,
        from: "bot",
        text: res.data.answer || "No response from AI.",
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      console.error("Ask Error:", err);
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 2, from: "system", text: "⚠️ Backend unreachable." },
      ]);
    } finally {
      setStatus("");
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleFileUpload = async (e) => {
    const newFiles = Array.from(e.target.files);
    setFiles((prev) => [...prev, ...newFiles]);

    const form = new FormData();
    newFiles.forEach((f) => form.append("file", f));

    try {
      setStatus("Uploading...");
      const res = await axios.post(`${NODE_BASE_URL}/api/upload`, form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          from: "system",
          text: "📄 Document uploaded successfully. You can ask questions now.",
        },
      ]);
      setStatus("");
    } catch (err) {
      console.error("Upload Error:", err);
      setStatus("Upload failed");
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 3, from: "system", text: "❌ Upload failed." },
      ]);
    }
  };

  return (
    <div className="w-full max-w-6xl h-[80vh] rounded-2xl shadow-2xl overflow-hidden grid grid-cols-12 bg-gradient-to-b from-zinc-900 to-gray-900">
      {/* Left: File Upload */}
      <div className="col-span-4 bg-zinc-800/50 border-r border-zinc-700 p-6 flex flex-col gap-4 min-h-0">
        <h2 className="text-lg font-semibold text-white">Files</h2>

        <div
          className={`flex-1 rounded-lg p-4 border-2 transition-colors ${
            dragOver
              ? "border-blue-500 bg-zinc-700/40"
              : "border-dashed border-zinc-600 bg-zinc-900/30"
          }`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            const droppedFiles = Array.from(e.dataTransfer.files);
            setFiles((prev) => [...prev, ...droppedFiles]);
          }}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            className="hidden"
            onChange={handleFileUpload}
          />
          <button
            onClick={() => fileInputRef.current.click()}
            className="text-sm text-zinc-200 underline"
          >
            Click or drag files to upload
          </button>
          <p className="text-xs text-zinc-400 mt-2">{status}</p>
        </div>

        <div className="overflow-auto text-sm text-zinc-300 space-y-2 h-48">
          {files.length === 0 ? (
            <p className="text-zinc-400">No files uploaded yet.</p>
          ) : (
            files.map((f, i) => (
              <div key={i} className="bg-zinc-900/50 p-2 rounded">
                {f.name}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Right: Chat */}
      {/* NOTE: min-h-0 on this flex column is crucial for the inner scroll to work */}
      <div className="col-span-8 flex flex-col min-h-0">
        {/* Scrollable message container */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-6 space-y-4 min-h-0"
          style={{ WebkitOverflowScrolling: "touch" }}
        >
          <AnimatePresence>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.from === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`p-4 rounded-2xl max-w-[80%] whitespace-pre-line ${
                    msg.from === "user"
                      ? "bg-blue-600 text-white"
                      : msg.from === "bot"
                      ? "bg-zinc-800 text-zinc-100"
                      : "bg-amber-600/20 text-amber-300 italic"
                  }`}
                >
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.text}</ReactMarkdown>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Input Bar (always visible) */}
        <div className="p-4 border-t border-zinc-700 flex gap-3 items-center bg-zinc-900">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about your uploaded document..."
            className="flex-1 rounded-lg p-3 text-white text-sm h-12 resize-none bg-zinc-800 placeholder-zinc-400 focus:outline-none"
          />
          <button
            onClick={sendMessage}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:brightness-110 active:scale-95 transition-transform"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
