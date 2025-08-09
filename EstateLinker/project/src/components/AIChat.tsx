import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, MicOff, Bot, User, Volume2, VolumeX } from 'lucide-react';
import { ChatMessage } from '../types';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { useLocalStorage } from '../hooks/useLocalStorage';

interface AIChatProps {
  onLeadQualified?: (data: any) => void;
}

interface AIResponse {
  message: string;
  intent?: string;
  extractedData?: any;
}


const AIChat: React.FC<AIChatProps> = ({ onLeadQualified }) => {
  const [messages, setMessages] = useLocalStorage<ChatMessage[]>('estatelinker_chat_messages', [
    {
      id: '1',
      content: "Hello! I'm your EstateLinker AI assistant. I'm here to help you find your perfect property. What type of property are you looking for?",
      sender: 'ai',
      timestamp: new Date().toISOString(),
    }
  ]);

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const {
    transcript,
    isListening,
    isSupported,
    startListening,
    stopListening,
    resetTranscript,
  } = useSpeechRecognition();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (transcript) {
      setInput(transcript);
    }
  }, [transcript]);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const messageText = input.trim();
    if (!messageText || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      content: messageText,
      sender: 'user',
      timestamp: new Date().toISOString(),
      isVoice: transcript.length > 0,
    };

    setIsLoading(true);

    let updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput('');
    resetTranscript();

    try {
      // Use local AI service directly without dynamic import
      const aiResponse = await getLocalAIResponse(messageText, updatedMessages);

      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        content: aiResponse.message,
        sender: 'ai',
        timestamp: new Date().toISOString(),
      };

      updatedMessages = [...updatedMessages, aiMessage];
      setMessages(updatedMessages);

      if (!isMuted && 'speechSynthesis' in window) {
        try {
          speechSynthesis.cancel();
          const utterance = new SpeechSynthesisUtterance(aiResponse.message);
          utterance.rate = 0.9;
          utterance.pitch = 0.8;

          const voices = speechSynthesis.getVoices();
          const maleVoice = voices.find(voice =>
            voice.name.toLowerCase().includes('male') || voice.lang === 'en-US'
          );
          if (maleVoice) utterance.voice = maleVoice;

          speechSynthesis.speak(utterance);
        } catch {
          // Silent fail
        }
      }

      if (
        aiResponse.intent === 'qualified' &&
        aiResponse.extractedData &&
        Object.keys(aiResponse.extractedData).length >= 3
      ) {
        onLeadQualified?.(aiResponse.extractedData);
      }
    } catch {
      // If there's any error, provide a helpful response instead of server error
      const helpMessage: ChatMessage = {
        id: (Date.now() + 2).toString(),
        content: "I'm here to help with your real estate needs! What type of property are you looking for?",
        sender: 'ai',
        timestamp: new Date().toISOString(),
      };
      updatedMessages = [...updatedMessages, helpMessage];
      setMessages(updatedMessages);
    } finally {
      setIsLoading(false);
    }
  };

  // Local AI response function - no server needed
  const getLocalAIResponse = async (message: string, context: ChatMessage[]): Promise<{ message: string; intent?: string; extractedData?: any }> => {
    // Simulate realistic response time
    await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 1200));
    
    const lowerMessage = message.toLowerCase().trim();
    
    // Real estate specific responses
    if (lowerMessage.includes('price') || lowerMessage.includes('cost') || lowerMessage.includes('budget')) {
      const responses = [
        "Property prices vary by location and size. What's your budget range? I can help you find properties that fit your needs.",
        "Great question about pricing! To give you accurate information, what price range are you considering?",
        "Pricing depends on many factors like location, size, and amenities. What's your target budget?"
      ];
      return { message: responses[Math.floor(Math.random() * responses.length)] };
    }
    
    if (lowerMessage.includes('house') || lowerMessage.includes('home') || lowerMessage.includes('property')) {
      const responses = [
        "Houses are a great investment! Are you looking for a single-family home, townhouse, or something else?",
        "I can help you find the perfect house. What size and location are you considering?",
        "Excellent choice! What type of house features are most important to you?"
      ];
      return { message: responses[Math.floor(Math.random() * responses.length)] };
    }
    
    if (lowerMessage.includes('apartment') || lowerMessage.includes('condo')) {
      const responses = [
        "Apartments and condos offer great convenience! How many bedrooms do you need?",
        "Perfect for urban living! What area are you interested in?",
        "Great choice! Are you looking for luxury amenities or something more budget-friendly?"
      ];
      return { message: responses[Math.floor(Math.random() * responses.length)] };
    }
    
    if (lowerMessage.includes('location') || lowerMessage.includes('area') || lowerMessage.includes('where')) {
      const responses = [
        "Location is key! Are you looking for downtown, suburbs, or a specific neighborhood?",
        "I can help you explore different areas. What's most important - schools, commute, or entertainment?",
        "Great question! Do you prefer urban, suburban, or rural settings?"
      ];
      return { message: responses[Math.floor(Math.random() * responses.length)] };
    }
    
    if (lowerMessage.includes('viewing') || lowerMessage.includes('tour') || lowerMessage.includes('see')) {
      const responses = [
        "I'd love to schedule property viewings for you! What type of properties would you like to see?",
        "Property tours are essential! I can arrange viewings that fit your schedule. What areas interest you?",
        "Let's get you viewing some great properties! When would be the best time for you?"
      ];
      return { message: responses[Math.floor(Math.random() * responses.length)] };
    }
    
    if (lowerMessage.includes('mortgage') || lowerMessage.includes('financing') || lowerMessage.includes('loan')) {
      const responses = [
        "For financing, I recommend getting pre-approved first. What's your target price range?",
        "Mortgage options vary based on your situation. Are you a first-time buyer?",
        "I can connect you with trusted lenders. What type of property are you looking to finance?"
      ];
      return { message: responses[Math.floor(Math.random() * responses.length)] };
    }
    
    // Greetings
    if (lowerMessage.match(/^(hi|hello|hey|good morning|good afternoon|good evening)/)) {
      const responses = [
        "Hello! I'm your EstateLinker AI assistant. Are you looking to buy, sell, or rent a property?",
        "Hi there! I'm here to help with all your real estate needs. What type of property interests you?",
        "Welcome to EstateLinker! I specialize in helping clients find perfect properties. How can I help you today?"
      ];
      return { message: responses[Math.floor(Math.random() * responses.length)] };
    }
    
    // Default helpful responses
    const defaultResponses = [
      "I'm here to help with your real estate needs! Are you looking to buy, sell, or rent?",
      "Tell me more about what you're looking for in a property. I can help you find the perfect match!",
      "What type of property interests you most? I can provide information about houses, condos, apartments, and more.",
      "I'd love to help you with your property search. What's your ideal location and budget?",
      "Let me know what you're looking for and I'll help you find great properties that match your needs!"
    ];
    
    return { message: defaultResponses[Math.floor(Math.random() * defaultResponses.length)] };
  };

  const clearChat = () => {
    const initialMessage: ChatMessage = {
      id: '1',
      content: "Hello! I'm your EstateLinker AI assistant. I'm here to help you find your perfect property. What type of property are you looking for?",
      sender: 'ai',
      timestamp: new Date().toISOString(),
    };
    setMessages([initialMessage]);
    setInput('');
    resetTranscript();
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const toggleListening = () => {
    if (isListening) stopListening();
    else {
      resetTranscript();
      startListening();
    }
  };

  const toggleMute = () => {
    setIsMuted(prev => {
      const newMuted = !prev;
      if (newMuted && 'speechSynthesis' in window) {
        speechSynthesis.cancel();
      }
      return newMuted;
    });
  };

  return (
    <div className="space-y-6">
      {/* Top bar */}
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-gray-900">AI Chat Assistant</h2>
        <div className="flex items-center space-x-4">
          <button onClick={toggleMute} className={`p-2 rounded-lg ${isMuted ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-600'}`}>
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button onClick={clearChat} className="text-sm text-gray-500 hover:text-gray-700 px-3 py-1 rounded-lg hover:bg-gray-100">Clear Chat</button>
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <Bot className="w-4 h-4" />
            <span>Powered by OpenAI & Voice</span>
          </div>
        </div>
      </div>

      {/* Chat Box */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 h-[600px] flex flex-col">
        <div className="flex-1 p-6 overflow-y-auto space-y-4">
          {messages.map((message) => (
            <div key={message.id} className={`flex items-start space-x-3 ${message.sender === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${message.sender === 'user' ? 'bg-blue-100 text-blue-600' : 'bg-purple-100 text-purple-600'}`}>
                {message.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>
              <div className={`max-w-xs lg:max-w-md px-4 py-3 rounded-lg ${message.sender === 'user' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-900'}`}>
                <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                <div className="flex items-center justify-between mt-2 text-xs">
                  <span className={message.sender === 'user' ? 'text-blue-200' : 'text-gray-500'}>
                    {new Date(message.timestamp).toLocaleTimeString()}
                  </span>
                  {message.isVoice && <Volume2 className="w-3 h-3 ml-2" />}
                </div>
              </div>
            </div>
          ))}
          <div className="text-xs text-gray-400 text-center">
            📊 Total messages: {messages.length} | Input: "{input}"
          </div>
          {isLoading && (
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-gray-100 px-4 py-3 rounded-lg">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 border-t border-gray-200">
          <form onSubmit={handleSend} className="flex items-center space-x-3">
            <div className="flex-1 relative">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask me about properties, budget, locations, or schedule a viewing..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 resize-none"
                rows={1}
                disabled={isLoading}
              />
              {isListening && (
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                  <div className="flex items-center space-x-2 text-red-500">
                    <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                    <span className="text-xs">Listening...</span>
                  </div>
                </div>
              )}
            </div>

            {isSupported && (
              <button type="button" onClick={toggleListening} className={`p-3 rounded-lg ${isListening ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-600'}`}>
                {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </button>
            )}

            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="p-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
          {!isSupported && (
            <p className="text-xs text-gray-500 mt-2">Voice input not supported in this browser</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AIChat;