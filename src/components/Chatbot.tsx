import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send, Leaf } from 'lucide-react';
import { GlassCard } from './GlassCard';
import { useAppStore } from '../store/useAppStore';

interface Message {
  role: 'user' | 'model';
  content: string;
}

export function Chatbot() {
  const { isChatbotOpen, toggleChatbot, scans } = useAppStore();
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', content: "Hi! I'm EcoLens. Have questions about recycling, materials, or your recent scan? Ask away!" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Get the most recent scan for context
  const recentScan = scans[0] || null;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isChatbotOpen]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', content: input.trim() };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMessage],
          context: recentScan ? {
            object: recentScan.object,
            material: recentScan.material,
            bestAction: recentScan.bestAction,
            userDescription: (recentScan as any).userDescription // Wait, did we save userDescription?
          } : undefined
        })
      });

      if (!response.ok) throw new Error('Network error');

      const data = await response.json();
      setMessages(prev => [...prev, { role: 'model', content: data.text }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'model', content: "Sorry, I'm having trouble connecting right now." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-50">
      <AnimatePresence>
        {isChatbotOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute bottom-16 right-0 w-[calc(100vw-32px)] max-w-[360px]"
          >
            <GlassCard variant="dark" className="flex flex-col h-[450px] shadow-2xl border-white/20">
              {/* Header */}
              <div className="p-4 border-b border-white/10 flex items-center justify-between bg-emerald-primary/40">
                <div className="flex items-center gap-2">
                  <div className="bg-emerald-light p-1.5 rounded-lg text-forest">
                    <Leaf className="w-4 h-4" />
                  </div>
                  <span className="font-serif font-medium text-white">Ask AI</span>
                </div>
                <button 
                  onClick={() => toggleChatbot(false)}
                  className="p-1 hover:bg-white/10 rounded-full text-sand/70 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 hide-scrollbar bg-black/20">
                {messages.map((msg, idx) => (
                  <div 
                    key={idx} 
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div 
                      className={`max-w-[85%] p-3 rounded-2xl text-sm ${
                        msg.role === 'user' 
                          ? 'bg-emerald-light text-forest rounded-br-sm' 
                          : 'bg-white/10 text-white rounded-bl-sm border border-white/5'
                      }`}
                    >
                      {msg.content}
                    </div>
                  </div>
                ))}
                {isLoading && (
                  <div className="flex justify-start">
                    <div className="bg-white/10 border border-white/5 p-3 rounded-2xl rounded-bl-sm flex gap-1.5 items-center">
                      <div className="w-1.5 h-1.5 bg-sand/50 rounded-full animate-bounce" />
                      <div className="w-1.5 h-1.5 bg-sand/50 rounded-full animate-bounce delay-75" />
                      <div className="w-1.5 h-1.5 bg-sand/50 rounded-full animate-bounce delay-150" />
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              <div className="p-3 border-t border-white/10 bg-black/40">
                <form 
                  onSubmit={(e) => { e.preventDefault(); handleSend(); }}
                  className="flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask about materials..."
                    className="flex-1 bg-white/5 border border-white/10 rounded-full px-4 py-2 text-sm text-white placeholder:text-sand/50 focus:outline-none focus:border-emerald-light/50 transition-colors"
                  />
                  <button
                    type="submit"
                    disabled={!input.trim() || isLoading}
                    className="p-2 bg-emerald-light text-forest rounded-full disabled:opacity-50 disabled:cursor-not-allowed hover:bg-white transition-colors shrink-0"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toggle Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => toggleChatbot()}
        className="w-14 h-14 bg-emerald-light rounded-full flex items-center justify-center shadow-lg text-forest hover:bg-white transition-colors"
      >
        {isChatbotOpen ? <X className="w-6 h-6" /> : <MessageCircle className="w-6 h-6" />}
      </motion.button>
    </div>
  );
}
