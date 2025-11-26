import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Sparkles, Globe, Minimize2, ExternalLink } from 'lucide-react';
import { generateAIResponse } from '../services/geminiService';
import { ChatMessage, AI_MODE } from '../types';

export const Chatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: 'Hi! I\'m CampusBot. I can help with study tips, campus info, or searching the web. How can I help you today?'
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [mode, setMode] = useState<AI_MODE>(AI_MODE.CHAT_PRO);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const handleSend = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: inputValue
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);

    try {
      const aiResponse = await generateAIResponse(messages, userMsg.text, mode);
      setMessages(prev => [...prev, aiResponse]);
    } catch (error) {
      console.error("Chat error", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-8 right-8 z-40 bg-indigo-600 hover:bg-indigo-700 text-white p-4 rounded-full shadow-2xl shadow-indigo-400/40 hover:scale-110 active:scale-95 transition-all duration-300 animate-fade-in ${isOpen ? 'hidden' : 'flex'}`}
      >
        <MessageCircle size={32} />
      </button>

      <div 
        className={`fixed inset-y-0 right-0 w-full md:w-[450px] bg-white dark:bg-slate-800 shadow-2xl z-50 transform transition-transform duration-300 cubic-bezier(0.16, 1, 0.3, 1) flex flex-col ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="bg-indigo-600 dark:bg-indigo-700 p-5 flex justify-between items-center text-white shrink-0 shadow-md z-10">
          <div className="flex items-center space-x-3">
            <div className="bg-white/20 p-2.5 rounded-xl backdrop-blur-sm">
              <Sparkles size={22} className="text-yellow-300" />
            </div>
            <div>
              <h3 className="font-bold font-heading text-xl tracking-tight">Campus Assistant</h3>
              <div className="flex items-center text-xs text-indigo-100 font-medium">
                <span className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></span>
                Online
              </div>
            </div>
          </div>
          <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-white/10 rounded-xl transition-colors active:scale-95">
            <Minimize2 size={20} />
          </button>
        </div>

        <div className="bg-white dark:bg-slate-800 p-3 flex space-x-3 shrink-0 border-b border-slate-100 dark:border-slate-700">
          <button
            onClick={() => setMode(AI_MODE.CHAT_PRO)}
            className={`flex-1 flex items-center justify-center py-2.5 text-sm font-bold rounded-xl transition-all ${
              mode === AI_MODE.CHAT_PRO
                ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 ring-1 ring-indigo-200 dark:ring-indigo-700'
                : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700'
            }`}
          >
            <Sparkles size={16} className="mr-2" />
            Deep Chat
          </button>
          <button
            onClick={() => setMode(AI_MODE.WEB_SEARCH)}
            className={`flex-1 flex items-center justify-center py-2.5 text-sm font-bold rounded-xl transition-all ${
              mode === AI_MODE.WEB_SEARCH
                ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 ring-1 ring-indigo-200 dark:ring-indigo-700'
                : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700'
            }`}
          >
            <Globe size={16} className="mr-2" />
            Web Search
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-6 bg-slate-50 dark:bg-slate-900 transition-colors">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-scale-in origin-bottom`}
            >
              <div
                className={`max-w-[85%] rounded-2xl p-4 shadow-sm ${
                  msg.role === 'user'
                    ? 'bg-indigo-600 text-white rounded-br-none'
                    : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-bl-none border border-slate-100 dark:border-slate-700'
                }`}
              >
                <div className="whitespace-pre-wrap text-[15px] leading-relaxed">{msg.text}</div>
                
                {msg.groundingSources && msg.groundingSources.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700">
                    <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wide">Sources</p>
                    <div className="space-y-1.5">
                      {msg.groundingSources.map((source, idx) => (
                        <a 
                          key={idx}
                          href={source.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center text-xs text-indigo-600 dark:text-indigo-400 hover:underline truncate bg-indigo-50 dark:bg-indigo-900/20 px-2 py-1 rounded-md"
                        >
                          <ExternalLink size={10} className="mr-1.5 flex-shrink-0" />
                          <span className="truncate">{source.title}</span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start animate-fade-in">
              <div className="bg-white dark:bg-slate-800 rounded-2xl rounded-bl-none p-4 shadow-sm border border-slate-100 dark:border-slate-700 flex items-center space-x-2">
                <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce delay-100"></div>
                <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce delay-200"></div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-5 bg-white dark:bg-slate-800 border-t border-slate-100 dark:border-slate-700 shrink-0 transition-colors shadow-[0_-5px_15px_rgba(0,0,0,0.02)]">
          <div className="relative flex items-center">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder={mode === AI_MODE.WEB_SEARCH ? "Search the web..." : "Ask me anything..."}
              className="w-full bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-white rounded-2xl py-3.5 pl-5 pr-14 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500"
            />
            <button
              onClick={handleSend}
              disabled={!inputValue.trim() || isLoading}
              className="absolute right-2 p-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95 shadow-md shadow-indigo-200 dark:shadow-indigo-900/20"
            >
              <Send size={18} />
            </button>
          </div>
          <div className="text-center mt-3">
            <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 bg-slate-50 dark:bg-slate-900 px-3 py-1 rounded-full">
              {mode === AI_MODE.WEB_SEARCH ? 'Powered by Gemini 2.5 Flash + Search' : 'Powered by Gemini 3 Pro'}
            </span>
          </div>
        </div>
      </div>
    </>
  );
};