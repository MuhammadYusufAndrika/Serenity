import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/chatbotsection.css";

axios.defaults.baseURL = process.env.REACT_APP_SERVER_DOMAIN || "http://localhost:8002";

const ChatbotSection = () => {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Halo! 👋 Saya Sera, Mental Health Companion dari Serenity. Saya di sini untuk mendukung perjalanan kesehatan mental Anda. Bagaimana perasaan Anda hari ini? 💚",
      sender: "bot",
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const quickReplies = [
    { id: 1, text: "Saya merasa cemas", emoji: "😰" },
    { id: 2, text: "Cari konselor", emoji: "👩‍⚕️" },
    { id: 3, text: "Butuh bantuan darurat", emoji: "🆘" },
    { id: 4, text: "Tips self-care", emoji: "💚" },
    { id: 5, text: "Saya stres", emoji: "😔" },
    { id: 6, text: "Info layanan", emoji: "ℹ️" },
  ];

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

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

    try {
      // Send message to Gemini API with RAG
      const response = await axios.post("/api/chatbot/message", {
        message: messageText,
        conversationHistory: messages.slice(-10), // Send last 10 messages for context
      });

      const botMessage = {
        id: Date.now() + 1,
        text: response.data.response,
        sender: "bot",
        timestamp: new Date(),
        isCrisis: response.data.isCrisis,
      };

      setMessages((prev) => [...prev, botMessage]);

      if (response.data.isCrisis) {
        setTimeout(() => {
          const emergencyMessage = {
            id: Date.now() + 2,
            text: "Apakah Anda ingin saya menghubungkan Anda dengan konselor darurat sekarang?",
            sender: "bot",
            timestamp: new Date(),
            hasEmergencyAction: true,
          };
          setMessages((prev) => [...prev, emergencyMessage]);
        }, 1000);
      }
    } catch (error) {
      console.error("Chat error:", error);

      // Fallback response
      const fallbackMessage = {
        id: Date.now() + 1,
        text: "Maaf, saya mengalami sedikit gangguan. Tapi saya tetap di sini untuk mendengarkan Anda. Bisa ceritakan lebih detail tentang yang Anda rasakan? 💙",
        sender: "bot",
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, fallbackMessage]);
    }

    setIsTyping(false);
  };

  const handleQuickReply = (reply) => {
    handleSend(reply.text);

    // Navigate based on quick reply
    setTimeout(() => {
      if (reply.text.includes("Cari konselor")) {
        navigate("/konselor");
      }
    }, 2000);
  };

  const handleEmergencyAction = () => {
    // Add emergency contact message
    const emergencyMessage = {
      id: Date.now(),
      text: "🚨 KONTAK DARURAT AKTIF:\n\n📞 Hotline Serenity: 119 ext 8\n📞 Halo Kemkes: 1500-567\n📞 Emergency: 112\n\nSaya juga akan mencarikan konselor darurat yang tersedia sekarang...",
      sender: "bot",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, emergencyMessage]);

    // Simulate finding emergency counselor
    setTimeout(() => {
      const counselorMessage = {
        id: Date.now() + 1,
        text: "✅ Saya menemukan konselor darurat yang tersedia:\n\n👩‍⚕️ Dr. Sarah (Psikolog Klinis)\n🕐 Tersedia sekarang\n💬 Online/Telepon\n\nApakah Anda ingin saya menghubungkan sekarang?",
        sender: "bot",
        timestamp: new Date(),
        hasConnectAction: true,
      };
      setMessages((prev) => [...prev, counselorMessage]);
    }, 2000);
  };

  const formatTime = (timestamp) => {
    return timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <section className="chatbot-section" id="chatbot">
      <div className="chatbot-section-container">
        <div className="chatbot-header">
          <div className="section-badge">
            <span className="badge-icon">🤖</span>
            <span>AI Mental Health Assistant</span>
          </div>
          <h2 className="section-title text-gradient">
            Chat dengan Sera
            <br />
            <span className="highlight">AI Companion Anda</span>
          </h2>
          <p className="section-description">Berbicara dengan Sera, AI mental health companion yang siap mendengarkan dan memberikan dukungan 24/7. Dapatkan tips self-care, informasi layanan, atau hubungan dengan konselor profesional.</p>
        </div>

        <div className="chatbot-interface">
          <div className="chat-window-section">
            <div className="chat-header-section">
              <div className="chat-header-info">
                <div className="chat-avatar">
                  <span>🤖</span>
                </div>
                <div className="chat-header-text">
                  <h3>Sera - Mental Health Companion</h3>
                  <span className="status">
                    <div className="status-dot"></div>
                    Selalu siap membantu ✨
                  </span>
                </div>
              </div>
            </div>

            <div className="chat-messages-section">
              {messages.map((message) => (
                <div key={message.id} className={`message ${message.sender === "user" ? "user-message" : "bot-message"}`}>
                  {message.sender === "bot" && (
                    <div className="message-avatar">
                      <span>🤖</span>
                    </div>
                  )}
                  <div className="message-bubble">
                    <div className="message-text">{message.text}</div>

                    {/* Emergency Action Button */}
                    {message.hasEmergencyAction && (
                      <div className="message-actions">
                        <button className="action-btn emergency" onClick={handleEmergencyAction}>
                          🚨 Ya, hubungkan sekarang
                        </button>
                        <button className="action-btn secondary" onClick={() => navigate("/konselor")}>
                          👥 Lihat konselor
                        </button>
                      </div>
                    )}

                    {/* Connect Action Button */}
                    {message.hasConnectAction && (
                      <div className="message-actions">
                        <button
                          className="action-btn primary"
                          onClick={() => {
                            const connectMessage = {
                              id: Date.now(),
                              text: "✅ Menghubungkan Anda dengan Dr. Sarah...\n\n📞 Panggilan akan dimulai dalam 30 detik\n💬 Atau Anda bisa chat langsung sekarang\n\nDr. Sarah sudah siap untuk membantu Anda. 💚",
                              sender: "bot",
                              timestamp: new Date(),
                            };
                            setMessages((prev) => [...prev, connectMessage]);
                          }}
                        >
                          ✅ Ya, hubungkan
                        </button>
                        <button className="action-btn secondary" onClick={() => navigate("/konselor")}>
                          🔍 Cari konselor lain
                        </button>
                      </div>
                    )}

                    {/* Regular Action Buttons */}
                    {message.sender === "bot" && (message.text.includes("konselor") || message.text.includes("booking")) && !message.hasEmergencyAction && !message.hasConnectAction && (
                      <div className="message-actions">
                        <button className="action-btn primary" onClick={() => navigate("/konselor")}>
                          👥 Lihat Konselor
                        </button>
                      </div>
                    )}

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
              <div className="quick-replies-section">
                <div className="quick-replies-title">Aksi cepat:</div>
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

            <div className="chat-input-section">
              <div className="input-wrapper">
                <input ref={inputRef} type="text" value={inputValue} onChange={(e) => setInputValue(e.target.value)} onKeyPress={(e) => e.key === "Enter" && handleSend()} placeholder="Ketik pesan Anda..." disabled={isTyping} />
                <button className="send-btn" onClick={() => handleSend()} disabled={!inputValue.trim() || isTyping}>
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          <div className="chatbot-features">
            <div className="feature-card">
              <div className="feature-icon">🧠</div>
              <h4>AI-Powered</h4>
              <p>Teknologi AI terdepan untuk memahami dan merespons kebutuhan mental health Anda</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🔒</div>
              <h4>Privasi Terjamin</h4>
              <p>Percakapan Anda aman dan privat. Kami menghormati kerahasiaan Anda</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">⚡</div>
              <h4>Respon Instan</h4>
              <p>Dapatkan dukungan langsung kapan saja, 24/7 tanpa perlu menunggu</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🤝</div>
              <h4>Hubungkan ke Konselor</h4>
              <p>Sera dapat membantu menghubungkan Anda dengan konselor profesional yang tepat</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ChatbotSection;
