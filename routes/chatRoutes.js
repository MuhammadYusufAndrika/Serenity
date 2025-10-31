const express = require("express");
const auth = require("../middleware/auth");
const { getOrCreateConversation, getMessages, sendMessage, getUserConversations, closeConversation } = require("../controllers/chatController");

const chatRouter = express.Router();

// Get or create conversation for an appointment (requires auth)
chatRouter.get("/conversation/:appointmentId", auth, getOrCreateConversation);

// Get all conversations for a user (counselor dashboard)
chatRouter.get("/conversations", auth, getUserConversations);

// Get messages for a conversation (requires auth)
chatRouter.get("/messages/:conversationId", auth, getMessages);

// Send message (requires auth)
chatRouter.post("/message/:conversationId", auth, sendMessage);

// Close conversation (counselor only)
chatRouter.put("/close/:conversationId", auth, closeConversation);

module.exports = chatRouter;
