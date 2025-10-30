import React from "react";
import ChatUI from "./components/ChatUI";

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-zinc-950 text-zinc-100">
      {/* ===== Header ===== */}
      <header className="w-full border-b border-zinc-800 bg-zinc-900/80 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-white tracking-tight">
            AskDoc <span className="text-blue-500">AI</span>
          </h1>
          <p className="text-sm text-zinc-400 hidden sm:block">
            Smart Document Question-Answering Assistant
          </p>
        </div>
      </header>

      {/* ===== Main Chat Area ===== */}
      <main className="flex-1 flex items-center justify-center p-6 overflow-hidden">
        <ChatUI />
      </main>

      {/* ===== Footer ===== */}
      <footer className="w-full border-t border-zinc-800 bg-zinc-900/80 text-center py-3 text-xs text-zinc-500">
        <p>
          © {new Date().getFullYear()} AskDoc AI · Built with{" "}
          <span className="text-blue-400">MERN + Flask + Gemini</span>
        </p>
      </footer>
    </div>
  );
}
