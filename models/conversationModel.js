const mongoose = require("mongoose");

const conversationSchema = new mongoose.Schema(
  {
    appointmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Appointment",
      required: true,
      unique: true, // One conversation per appointment
    },
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    counselorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: ["active", "closed", "pending"],
      default: "active",
    },
    lastMessageAt: {
      type: Date,
      default: Date.now,
    },
    lastMessage: {
      content: String,
      sender: String, // 'patient' or 'counselor'
    },
  },
  { timestamps: true }
);

// Index for faster queries
conversationSchema.index({ patientId: 1, counselorId: 1 });
conversationSchema.index({ appointmentId: 1 });

const conversationModel = mongoose.model("Conversation", conversationSchema);

module.exports = conversationModel;
