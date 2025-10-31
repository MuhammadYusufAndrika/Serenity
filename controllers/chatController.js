const Conversation = require("../models/conversationModel");
const Message = require("../models/messageModel");
const Appointment = require("../models/appointmentModel");
const User = require("../models/userModel");

// Start or get conversation for an appointment
const getOrCreateConversation = async (req, res) => {
  try {
    const { appointmentId } = req.params;
    const userId = req.locals; // From auth middleware

    // Verify appointment exists and user is part of it
    const appointment = await Appointment.findById(appointmentId)
      .populate("userId", "firstname lastname")
      .populate("doctorId", "userId")
      .populate({
        path: "doctorId",
        populate: {
          path: "userId",
          select: "firstname lastname",
        },
      });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    // Check if user is either patient or counselor in this appointment
    const isPatient = appointment.userId._id.toString() === userId;
    const isCounselor = appointment.doctorId.userId._id.toString() === userId;

    if (!isPatient && !isCounselor) {
      return res.status(403).json({
        success: false,
        message: "Access denied. You are not part of this appointment.",
      });
    }

    // Check if appointment is confirmed
    if (appointment.status !== "Completed" && appointment.status !== "Pending") {
      return res.status(400).json({
        success: false,
        message: "Chat is only available for confirmed appointments.",
      });
    }

    // Find or create conversation
    let conversation = await Conversation.findOne({ appointmentId }).populate("patientId", "firstname lastname pic").populate("counselorId", "firstname lastname pic");

    if (!conversation) {
      conversation = new Conversation({
        appointmentId,
        patientId: appointment.userId._id,
        counselorId: appointment.doctorId.userId._id,
        status: "active",
      });
      await conversation.save();

      // Populate after save
      conversation = await Conversation.findById(conversation._id).populate("patientId", "firstname lastname pic").populate("counselorId", "firstname lastname pic");

      // Create welcome message
      const welcomeMessage = new Message({
        conversationId: conversation._id,
        senderId: appointment.doctorId.userId._id,
        senderType: "counselor",
        content: `Hello ${appointment.userId.firstname}! I'm ready to help you. How are you feeling today?`,
        messageType: "system",
      });
      await welcomeMessage.save();
    }

    res.json({
      success: true,
      conversation,
      appointment: {
        id: appointment._id,
        date: appointment.date,
        time: appointment.time,
        status: appointment.status,
      },
    });
  } catch (error) {
    console.error("Error in getOrCreateConversation:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Get messages for a conversation
const getMessages = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { page = 1, limit = 50 } = req.query;
    const userId = req.locals;

    // Verify user is part of conversation
    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found",
      });
    }

    const isAuthorized = conversation.patientId.toString() === userId || conversation.counselorId.toString() === userId;

    if (!isAuthorized) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    // Get messages with pagination
    const messages = await Message.find({
      conversationId,
      isDeleted: false,
    })
      .populate("senderId", "firstname lastname pic")
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    // Mark messages as read
    await Message.updateMany(
      {
        conversationId,
        senderId: { $ne: userId },
        "readBy.userId": { $ne: userId },
      },
      {
        $push: {
          readBy: {
            userId,
            readAt: new Date(),
          },
        },
      }
    );

    res.json({
      success: true,
      messages: messages.reverse(), // Reverse to show oldest first
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: await Message.countDocuments({ conversationId, isDeleted: false }),
      },
    });
  } catch (error) {
    console.error("Error in getMessages:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Send a message
const sendMessage = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { content, messageType = "text" } = req.body;
    const userId = req.locals;

    if (!content || content.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: "Message content is required",
      });
    }

    // Verify conversation exists and user is part of it
    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found",
      });
    }

    const isPatient = conversation.patientId.toString() === userId;
    const isCounselor = conversation.counselorId.toString() === userId;

    if (!isPatient && !isCounselor) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    // Create message
    const message = new Message({
      conversationId,
      senderId: userId,
      senderType: isPatient ? "patient" : "counselor",
      content: content.trim(),
      messageType,
      readBy: [
        {
          userId,
          readAt: new Date(),
        },
      ],
    });

    await message.save();

    // Update conversation last message
    conversation.lastMessage = {
      content: content.trim(),
      sender: isPatient ? "patient" : "counselor",
    };
    conversation.lastMessageAt = new Date();
    await conversation.save();

    // Populate sender info
    const populatedMessage = await Message.findById(message._id).populate("senderId", "firstname lastname pic");

    res.json({
      success: true,
      message: populatedMessage,
    });
  } catch (error) {
    console.error("Error in sendMessage:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Get all conversations for a user (counselor dashboard)
const getUserConversations = async (req, res) => {
  try {
    const userId = req.locals;
    const { status = "active" } = req.query;

    // Check if user is a counselor
    const user = await User.findById(userId);
    if (!user.isDoctor) {
      return res.status(403).json({
        success: false,
        message: "Access denied. Counselor access required.",
      });
    }

    const conversations = await Conversation.find({
      counselorId: userId,
      status,
    })
      .populate("patientId", "firstname lastname pic")
      .populate("appointmentId", "date time status")
      .sort({ lastMessageAt: -1 });

    // Get unread message counts for each conversation
    const conversationsWithUnread = await Promise.all(
      conversations.map(async (conv) => {
        const unreadCount = await Message.countDocuments({
          conversationId: conv._id,
          senderId: { $ne: userId },
          "readBy.userId": { $ne: userId },
        });

        return {
          ...conv.toObject(),
          unreadCount,
        };
      })
    );

    res.json({
      success: true,
      conversations: conversationsWithUnread,
    });
  } catch (error) {
    console.error("Error in getUserConversations:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Close conversation
const closeConversation = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const userId = req.locals;

    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found",
      });
    }

    // Only counselor can close conversation
    if (conversation.counselorId.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: "Only counselor can close conversation",
      });
    }

    conversation.status = "closed";
    await conversation.save();

    // Send system message
    const systemMessage = new Message({
      conversationId,
      senderId: userId,
      senderType: "counselor",
      content: "This conversation has been closed. Thank you for using our service!",
      messageType: "system",
    });
    await systemMessage.save();

    res.json({
      success: true,
      message: "Conversation closed successfully",
    });
  } catch (error) {
    console.error("Error in closeConversation:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

module.exports = {
  getOrCreateConversation,
  getMessages,
  sendMessage,
  getUserConversations,
  closeConversation,
};
