'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Message } from '../types';
import { GardenAgentEngine } from '../lib/agent';

export default function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [agent] = useState(() => new GardenAgentEngine());
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Initial greeting
    const initialMessage = agent.getInitialMessage();
    const greeting: Message = {
      id: '0',
      role: 'assistant',
      content: "Welcome! I'm your AI garden design consultant. I'll help you discover the perfect garden style tailored to your preferences, lifestyle, and space. Let's create something beautiful together!\n\n" + initialMessage,
      timestamp: Date.now(),
    };

    setTimeout(() => {
      setMessages([greeting]);
    }, 500);
  }, [agent]);

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputValue,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    // Simulate processing delay for natural feel
    setTimeout(() => {
      const response = agent.processUserMessage(inputValue);

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response,
        timestamp: Date.now(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
      setIsTyping(false);
    }, 800 + Math.random() * 700);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex flex-col h-screen max-w-4xl mx-auto p-4">
      <header className="flex-shrink-0 py-6 px-4 bg-white/80 backdrop-blur-sm rounded-t-2xl shadow-sm border-b border-green-100">
        <h1 className="text-3xl font-bold text-green-800 mb-2">
          🌱 Garden Design Questionnaire
        </h1>
        <p className="text-green-600">AI-Powered Personalized Garden Consultation</p>
      </header>

      <div className="flex-1 overflow-y-auto p-6 bg-white/60 backdrop-blur-sm space-y-4">
        <AnimatePresence initial={false}>
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-2xl px-5 py-3 shadow-md ${
                  message.role === 'user'
                    ? 'bg-green-600 text-white'
                    : 'bg-white text-gray-800 border border-green-100'
                }`}
              >
                <div className="whitespace-pre-wrap break-words">
                  {message.content.split('\n').map((line, i) => {
                    // Handle markdown-style bold
                    if (line.includes('**')) {
                      const parts = line.split('**');
                      return (
                        <p key={i} className="mb-2">
                          {parts.map((part, j) =>
                            j % 2 === 1 ? <strong key={j}>{part}</strong> : part
                          )}
                        </p>
                      );
                    }
                    // Handle bullet points
                    if (line.trim().startsWith('•') || line.trim().startsWith('-')) {
                      return (
                        <p key={i} className="mb-1 ml-2">
                          {line}
                        </p>
                      );
                    }
                    return line ? <p key={i} className="mb-2">{line}</p> : <br key={i} />;
                  })}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {isTyping && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-start"
          >
            <div className="bg-white text-gray-800 border border-green-100 rounded-2xl px-5 py-3 shadow-md">
              <div className="flex space-x-2">
                <div className="w-2 h-2 bg-green-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-2 bg-green-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 bg-green-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
            </div>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="flex-shrink-0 p-4 bg-white/80 backdrop-blur-sm rounded-b-2xl shadow-sm border-t border-green-100">
        <div className="flex gap-3">
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Share your thoughts about your dream garden..."
            className="flex-1 px-4 py-3 rounded-xl border-2 border-green-200 focus:border-green-500 focus:outline-none transition-colors bg-white"
            disabled={isTyping}
          />
          <button
            onClick={handleSendMessage}
            disabled={!inputValue.trim() || isTyping}
            className="px-6 py-3 bg-green-600 text-white rounded-xl font-semibold hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors shadow-md"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
