import React, { useState, useRef, useEffect } from "react";
import "../styles/chatbot.css";

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Hi! 👋 I'm your health assistant. How can I help you today?",
      sender: "bot",
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const quickReplies = [
    { id: 1, text: "Book an appointment", emoji: "📅" },
    { id: 2, text: "Find doctors", emoji: "👨‍⚕️" },
    { id: 3, text: "Emergency help", emoji: "🚨" },
    { id: 4, text: "Health tips", emoji: "💡" },
  ];

  const botResponses = {
    "book an appointment": "I can help you book an appointment! Please visit our 'Doctors' page to see available specialists and their schedules. 📅",
    "find doctors": "Great! You can browse our qualified doctors by specialty. Would you like me to direct you to the doctors page? 👨‍⚕️",
    "emergency help": "For medical emergencies, please call 911 immediately! 🚨 For non-emergency consultations, our platform offers 24/7 support.",
    "health tips": "Here are some quick health tips: 💡\n• Stay hydrated\n• Exercise regularly\n• Get enough sleep\n• Eat balanced meals\n• Schedule regular checkups",
    default: "I understand you're looking for help. You can:\n• Book appointments with doctors\n• Browse medical specialists\n• Get health information\n• Contact support\n\nWhat would you like to do? 🤔",
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSend = async (messageText = inputValue) => {
    if (!messageText.trim()) return;

    const userMessage = {
      id: Date.now(),
      text: messageText,
      sender: "user",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setIsTyping(true);

    // Simulate typing delay
    setTimeout(() => {
      const response = getBotResponse(messageText.toLowerCase());
      const botMessage = {
        id: Date.now() + 1,
        text: response,
        sender: "bot",
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, botMessage]);
      setIsTyping(false);
    }, 1000 + Math.random() * 1000);
  };

  const getBotResponse = (message) => {
    for (const [key, response] of Object.entries(botResponses)) {
      if (key !== "default" && message.includes(key)) {
        return response;
      }
    }
    return botResponses.default;
  };

  const handleQuickReply = (reply) => {
    handleSend(reply.text);
  };

  const toggleChat = () => {
    setIsOpen(!isOpen);
  };

  const formatTime = (timestamp) => {
    return timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className="chatbot-container">
      {/* Chat Button */}
      <button className={`chat-toggle ${isOpen ? "open" : ""}`} onClick={toggleChat} aria-label="Toggle chat">
        {isOpen ? (
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
          </svg>
        ) : (
          <div className="chat-icon">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M20 2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h4v3c0 .6.4 1 1 1 .2 0 .5-.1.7-.3L14.4 18H20c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z" />
            </svg>
            <div className="chat-notification">
              <span>💬</span>
            </div>
          </div>
        )}
      </button>

      {/* Chat Window */}
      <div className={`chat-window ${isOpen ? "open" : ""}`}>
        <div className="chat-header">
          <div className="chat-header-info">
            <div className="chat-avatar">
              <span>🤖</span>
            </div>
            <div className="chat-header-text">
              <h3>Health Assistant</h3>
              <span className="status">
                <div className="status-dot"></div>
                Online
              </span>
            </div>
          </div>
          <button className="chat-minimize" onClick={toggleChat}>
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 13H5v-2h14v2z" />
            </svg>
          </button>
        </div>

        <div className="chat-messages">
          {messages.map((message) => (
            <div key={message.id} className={`message ${message.sender === "user" ? "user-message" : "bot-message"}`}>
              {message.sender === "bot" && (
                <div className="message-avatar">
                  <span>🤖</span>
                </div>
              )}
              <div className="message-bubble">
                <div className="message-text">{message.text}</div>
                <div className="message-time">{formatTime(message.timestamp)}</div>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="message bot-message typing">
              <div className="message-avatar">
                <span>🤖</span>
              </div>
              <div className="message-bubble">
                <div className="typing-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Replies */}
        {messages.length === 1 && (
          <div className="quick-replies">
            <div className="quick-replies-title">Quick actions:</div>
            <div className="quick-replies-grid">
              {quickReplies.map((reply) => (
                <button key={reply.id} className="quick-reply-btn" onClick={() => handleQuickReply(reply)}>
                  <span className="quick-reply-emoji">{reply.emoji}</span>
                  <span className="quick-reply-text">{reply.text}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="chat-input">
          <div className="input-wrapper">
            <input ref={inputRef} type="text" value={inputValue} onChange={(e) => setInputValue(e.target.value)} onKeyPress={(e) => e.key === "Enter" && handleSend()} placeholder="Type your message..." disabled={isTyping} />
            <button className="send-btn" onClick={() => handleSend()} disabled={!inputValue.trim() || isTyping}>
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chatbot;
