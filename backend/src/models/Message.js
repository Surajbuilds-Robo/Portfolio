const mongoose = require('mongoose');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const messageSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Sender name is required'],
      trim: true,
      maxlength: [100, 'Sender name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Sender email is required'],
      lowercase: true,
      trim: true,
      maxlength: [254, 'Email cannot exceed 254 characters'],
      match: [EMAIL_REGEX, 'Please provide a valid email address'],
    },
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      trim: true,
      maxlength: [200, 'Subject cannot exceed 200 characters'],
    },
    message: {
      type: String,
      required: [true, 'Message body is required'],
      trim: true,
      maxlength: [5000, 'Message cannot exceed 5000 characters'],
    },
    status: {
      type: String,
      enum: {
        values: ['unread', 'read', 'replied', 'archived'],
        message: 'Status must be unread, read, replied, or archived',
      },
      default: 'unread',
    },
  },
  {
    timestamps: true,
  }
);

messageSchema.index({ status: 1 });
messageSchema.index({ createdAt: -1 });
messageSchema.index({ status: 1, createdAt: -1 });

const Message = mongoose.model('Message', messageSchema);

module.exports = Message;
