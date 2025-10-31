const express = require("express");
const { sendMessage } = require("../controllers/chatbotController");

const chatbotRouter = express.Router();

// Route untuk mengirim pesan ke chatbot
chatbotRouter.post("/message", sendMessage);

module.exports = chatbotRouter;
