import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import jwt_decode from "jwt-decode";
import { toast } from "react-hot-toast";
import "../styles/counselorchat.css";

// Set base URL for axios
axios.defaults.baseURL = process.env.REACT_APP_SERVER_DOMAIN || "http://localhost:8002/api";

const CounselorChat = () => {
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const token = localStorage.getItem("token");
  const pollInterval = useRef(null);

  useEffect(() => {
    if (token) {
      fetchConversations();
      // Poll for new messages every 5 seconds
      pollInterval.current = setInterval(fetchConversations, 5000);
    }

    return () => {
      if (pollInterval.current) {
        clearInterval(pollInterval.current);
      }
    };
  }, [token]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (selectedConversation) {
      // Poll for new messages in selected conversation
      const messageInterval = setInterval(() => {
        fetchMessages(selectedConversation._id);
      }, 3000);

      return () => clearInterval(messageInterval);
    }
  }, [selectedConversation]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // Fetch all conversations for the counselor
  const fetchConversations = async () => {
    try {
      setLoading(true);
      const response = await axios.get("/chat/conversations", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success) {
        setConversations(response.data.conversations);
      }
    } catch (error) {
      console.error("Error fetching conversations:", error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch messages for selected conversation
  const fetchMessages = async (conversationId) => {
    try {
      const response = await axios.get(`/chat/messages/${conversationId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success) {
        const formattedMessages = response.data.messages.map((msg) => ({
          id: msg._id,
          text: msg.content,
          sender: msg.senderType === "counselor" ? "counselor" : msg.messageType === "system" ? "system" : "patient",
          timestamp: new Date(msg.createdAt),
          senderInfo: msg.senderId,
        }));
        setMessages(formattedMessages);
      }
    } catch (error) {
      console.error("Error fetching messages:", error);
    }
  };

  // Select a conversation
  const selectConversation = (conversation) => {
    setSelectedConversation(conversation);
    fetchMessages(conversation._id);
  };

  // Send message
  const handleSend = async (messageText = inputValue) => {
    if (!messageText.trim() || !selectedConversation || sending) return;

    const tempMessage = {
      id: Date.now(),
      text: messageText,
      sender: "counselor",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, tempMessage]);
    setInputValue("");
    setSending(true);

    try {
      const response = await axios.post(`/chat/message/${selectedConversation._id}`, { content: messageText }, { headers: { Authorization: `Bearer ${token}` } });

      if (response.data.success) {
        // Update the temporary message with the real one
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === tempMessage.id
              ? {
                  id: response.data.message._id,
                  text: response.data.message.content,
                  sender: "counselor",
                  timestamp: new Date(response.data.message.createdAt),
                }
              : msg
          )
        );

        // Update conversations list to show latest message
        fetchConversations();
      }
    } catch (error) {
      console.error("Error sending message:", error);
      // Remove temp message on error
      setMessages((prev) => prev.filter((msg) => msg.id !== tempMessage.id));
      toast.error("Gagal mengirim pesan. Silakan coba lagi.");
    } finally {
      setSending(false);
    }
  };

  // Close conversation
  const closeConversation = async (conversationId) => {
    try {
      const response = await axios.put(`/chat/close/${conversationId}`, {}, { headers: { Authorization: `Bearer ${token}` } });

      if (response.data.success) {
        toast.success("Percakapan ditutup");
        fetchConversations();
        if (selectedConversation && selectedConversation._id === conversationId) {
          fetchMessages(conversationId);
        }
      }
    } catch (error) {
      console.error("Error closing conversation:", error);
      toast.error("Gagal menutup percakapan");
    }
  };

  const formatTime = (timestamp) => {
    return timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const formatDate = (timestamp) => {
    return timestamp.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (!token) {
    return (
      <div className="counselor-chat-container">
        <div className="no-access">
          <h3>Akses Ditolak</h3>
          <p>Silakan login sebagai konselor untuk mengakses chat.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="counselor-chat-container">
      <div className="chat-layout">
        {/* Conversations Sidebar */}
        <div className="conversations-sidebar">
          <div className="sidebar-header">
            <h3>Chat Pasien</h3>
            <span className="conversation-count">{conversations.length} percakapan</span>
          </div>

          <div className="conversations-list">
            {loading ? (
              <div className="loading-state">
                <span>⏳</span>
                <p>Memuat percakapan...</p>
              </div>
            ) : conversations.length === 0 ? (
              <div className="empty-state">
                <span>📭</span>
                <p>Belum ada percakapan</p>
              </div>
            ) : (
              conversations.map((conversation) => (
                <div key={conversation._id} className={`conversation-item ${selectedConversation?._id === conversation._id ? "active" : ""}`} onClick={() => selectConversation(conversation)}>
                  <div className="conversation-avatar">
                    <img src={conversation.patientId.pic || "https://icon-library.com/images/anonymous-avatar-icon/anonymous-avatar-icon-25.jpg"} alt="Patient" />
                    {conversation.unreadCount > 0 && <div className="unread-badge">{conversation.unreadCount}</div>}
                  </div>

                  <div className="conversation-info">
                    <div className="conversation-header">
                      <h4>
                        {conversation.patientId.firstname} {conversation.patientId.lastname}
                      </h4>
                      <span className="conversation-time">{formatDate(new Date(conversation.lastMessageAt))}</span>
                    </div>

                    <div className="conversation-preview">
                      <p className="last-message">
                        {conversation.lastMessage?.sender === "patient" ? "Pasien" : "Anda"}: {conversation.lastMessage?.content || "Percakapan dimulai"}
                      </p>
                      <div className="conversation-meta">
                        <span className={`status-indicator ${conversation.status}`}>{conversation.status === "active" ? "Aktif" : "Ditutup"}</span>
                        {conversation.appointmentId && <span className="appointment-date">📅 {new Date(conversation.appointmentId.date).toLocaleDateString("id-ID")}</span>}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className="chat-area">
          {selectedConversation ? (
            <>
              {/* Chat Header */}
              <div className="chat-header">
                <div className="patient-info">
                  <img src={selectedConversation.patientId.pic || "https://icon-library.com/images/anonymous-avatar-icon/anonymous-avatar-icon-25.jpg"} alt="Patient" className="patient-avatar" />
                  <div className="patient-details">
                    <h3>
                      {selectedConversation.patientId.firstname} {selectedConversation.patientId.lastname}
                    </h3>
                    <span className="appointment-info">
                      📅 Appointment: {new Date(selectedConversation.appointmentId.date).toLocaleDateString("id-ID")} • {selectedConversation.appointmentId.time}
                    </span>
                  </div>
                </div>

                <div className="chat-actions">
                  {selectedConversation.status === "active" && (
                    <button onClick={() => closeConversation(selectedConversation._id)} className="close-chat-btn" title="Tutup Percakapan">
                      ✕ Tutup Chat
                    </button>
                  )}
                </div>
              </div>

              {/* Messages */}
              <div className="chat-messages">
                {messages.map((message) => (
                  <div key={message.id} className={`message ${message.sender}`}>
                    <div className="message-content">
                      <div className="message-bubble">
                        <div className="message-text">{message.text}</div>
                        <div className="message-time">{formatTime(message.timestamp)}</div>
                      </div>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input */}
              {selectedConversation.status === "active" && (
                <div className="chat-input">
                  <div className="input-wrapper">
                    <textarea
                      ref={inputRef}
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      placeholder="Ketik pesan Anda..."
                      rows="2"
                      onKeyPress={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          handleSend();
                        }
                      }}
                    />
                    <button onClick={handleSend} disabled={!inputValue.trim() || sending} className="send-btn">
                      {sending ? (
                        <span>⏳</span>
                      ) : (
                        <svg viewBox="0 0 24 24" fill="currentColor">
                          <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="no-selection">
              <div className="no-selection-content">
                <span>💬</span>
                <h3>Pilih Percakapan</h3>
                <p>Pilih percakapan dari sidebar untuk mulai chat dengan pasien.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CounselorChat;
