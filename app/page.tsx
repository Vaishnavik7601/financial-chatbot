"use client";

import React, { useState, useEffect } from 'react';

// Define the type for a message object
type Message = {
  text: string;
  sender: 'user' | 'bot';
  source?: string;
};

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  
  const apiKey ='0RBUcjKjxYtPY5repjc3Bo5o86N4z0AKJ5nphoIe'; // Replace with your actual key

  useEffect(() => {
    // This effect runs only on the client side after the component has mounted.
    setIsMounted(true);
  }, []);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    if (apiKey != '0RBUcjKjxYtPY5repjc3Bo5o86N4z0AKJ5nphoIe') {
        const errorMessage: Message = { text: "Please replace 'YOUR_COHERE_API_KEY' with your actual key in the code to use the chatbot.", sender: 'bot' };
        setMessages((prevMessages) => [...prevMessages, errorMessage]);
        return;
    }

    const userMessage: Message = { text: input, sender: 'user' };
    setMessages((prevMessages) => [...prevMessages, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const chatHistory = messages.map(msg => ({
        role: msg.sender === 'user' ? 'USER' : 'CHATBOT',
        message: msg.text
      }));

      const response = await fetch('https://api.cohere.ai/v1/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'command-r-plus', 
          message: input,
          chat_history: chatHistory,
        }),
      });

      if (!response.ok) {
        // Log the full error response for debugging
        const errorText = await response.text();
        console.error(`API call failed with status: ${response.status}`, errorText);
        throw new Error(`API call failed with status: ${response.status}`);
      }

      const result = await response.json();
      const botResponseText = result.text;
      const citation = result.citations && result.citations.length > 0
        ? `Source: ${result.citations[0].url}`
        : undefined;

      const botMessage: Message = {
        text: botResponseText,
        sender: 'bot',
        source: citation
      };

      setMessages((prevMessages) => [...prevMessages, botMessage]);

    } catch (error) {
      console.error("Failed to fetch bot response:", error);
      const errorMessage: Message = { text: "Sorry, I'm having trouble. Please try again later.", sender: 'bot' };
      setMessages((prevMessages) => [...prevMessages, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isMounted) {
    // Render a loading state or nothing on the server
    return null;
  }

  return (
    <div className="flex flex-col h-screen bg-gray-100 font-sans">
      <header className="p-4 bg-white shadow-md text-center">
        <h1 className="text-2xl font-bold text-gray-800">Financial Chatbot</h1>
      </header>

      {/* Message Display Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex ${
              message.sender === 'user' ? 'justify-end' : 'justify-start'
            }`}
          >
            <div
              className={`max-w-xs rounded-xl p-3 ${
                message.sender === 'user'
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-200 text-gray-800'
              }`}
            >
              <p>{message.text}</p>
              {message.source && (
                <p className="text-xs text-gray-500 mt-1 italic">Source: {message.source}</p>
              )}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="max-w-xs rounded-xl p-3 bg-gray-200 text-gray-800">
              <p>Bot is typing<span className="animate-pulse">...</span></p>
            </div>
          </div>
        )}
      </div>

      {/* Input Form */}
      <form onSubmit={handleSendMessage} className="flex p-4 border-t border-gray-300 bg-white items-center">
        <textarea
          className="flex-1 resize-none border rounded-xl p-2 focus:outline-none focus:ring focus:border-blue-300"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about banking, loans, or fraud..."
          rows={1}
        />
        <button
          type="submit"
          className="ml-2 px-4 py-2 bg-blue-500 text-white rounded-xl hover:bg-blue-600 focus:outline-none focus:ring disabled:bg-blue-300 transition-colors"
          disabled={isLoading}
        >
          Send
        </button>
      </form>
    </div>
  );
}
