const Message = require('../models/Message');
const { VALID_STATUSES } = require('../middleware/validateMessage');

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const parsePagination = (query) => {
  const currentPage = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(query.limit, 10) || 10));
  const skip = (currentPage - 1) * limit;
  return { currentPage, limit, skip };
};

const handleMongoError = (error, res, next) => {
  if (error.name === 'ValidationError') {
    const messages = Object.values(error.errors).map((err) => err.message);
    return res.status(400).json({
      success: false,
      message: messages.join('; '),
    });
  }
  return next(error);
};

/**
 * POST /api/messages
 * Public: submit a contact message.
 */
const submitMessage = async (req, res, next) => {
  try {
    const created = await Message.create(req.sanitizedMessage);

    return res.status(201).json({
      success: true,
      message: 'Message submitted successfully',
      data: {
        id: created._id,
        createdAt: created.createdAt,
      },
    });
  } catch (error) {
    return handleMongoError(error, res, next);
  }
};

/**
 * GET /api/messages/admin/all
 * Admin: list messages with pagination, status filter, search, and unread count.
 */
const getAllMessagesAdmin = async (req, res, next) => {
  try {
    const { currentPage, limit, skip } = parsePagination(req.query);
    const filter = {};

    if (req.query.status && VALID_STATUSES.includes(req.query.status)) {
      filter.status = req.query.status;
    }

    if (req.query.search && typeof req.query.search === 'string' && req.query.search.trim()) {
      const searchRegex = new RegExp(escapeRegex(req.query.search.trim()), 'i');
      filter.$or = [
        { name: searchRegex },
        { email: searchRegex },
        { subject: searchRegex },
      ];
    }

    const [messages, totalItems, unreadCount] = await Promise.all([
      Message.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Message.countDocuments(filter),
      Message.countDocuments({ status: 'unread' }),
    ]);

    const totalPages = Math.ceil(totalItems / limit) || 1;

    return res.status(200).json({
      success: true,
      message: 'Messages retrieved successfully',
      data: messages,
      meta: {
        unreadCount,
      },
      pagination: {
        currentPage,
        totalPages,
        totalItems,
        limit,
        hasNextPage: currentPage < totalPages,
        hasPrevPage: currentPage > 1,
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/messages/admin/stats
 * Admin: return aggregate message counts by status.
 */
const getMessageStatsAdmin = async (req, res, next) => {
  try {
    const [total, unread, read, replied, archived] = await Promise.all([
      Message.countDocuments(),
      Message.countDocuments({ status: 'unread' }),
      Message.countDocuments({ status: 'read' }),
      Message.countDocuments({ status: 'replied' }),
      Message.countDocuments({ status: 'archived' }),
    ]);

    return res.status(200).json({
      success: true,
      message: 'Message statistics retrieved successfully',
      data: {
        total,
        unread,
        read,
        replied,
        archived,
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/messages/admin/:id
 * Admin: retrieve a single message by ID.
 */
const getMessageByIdAdmin = async (req, res, next) => {
  try {
    const message = await Message.findById(req.params.id);

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Message retrieved successfully',
      data: message,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PATCH /api/messages/admin/:id/status
 * Admin: update message status (unread, read, replied, archived).
 */
const updateMessageStatusAdmin = async (req, res, next) => {
  try {
    const updated = await Message.findByIdAndUpdate(
      req.params.id,
      { $set: { status: req.body.status } },
      { returnDocument: 'after', runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'Message not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Message status updated successfully',
      data: updated,
    });
  } catch (error) {
    return handleMongoError(error, res, next);
  }
};

/**
 * DELETE /api/messages/admin/:id
 * Admin: delete a message by ID.
 */
const deleteMessageAdmin = async (req, res, next) => {
  try {
    const deleted = await Message.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Message not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Message deleted successfully',
      data: { id: deleted._id },
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  submitMessage,
  getAllMessagesAdmin,
  getMessageStatsAdmin,
  getMessageByIdAdmin,
  updateMessageStatusAdmin,
  deleteMessageAdmin,
};
