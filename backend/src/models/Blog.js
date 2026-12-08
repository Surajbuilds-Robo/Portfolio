const mongoose = require('mongoose');

const blogSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Blog title is required'],
      trim: true,
      maxlength: [180, 'Blog title cannot exceed 180 characters'],
    },
    slug: {
      type: String,
      required: [true, 'Blog slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: [200, 'Blog slug cannot exceed 200 characters'],
    },
    excerpt: {
      type: String,
      trim: true,
      maxlength: [500, 'Excerpt cannot exceed 500 characters'],
    },
    content: {
      type: String,
      required: [true, 'Blog content is required'],
    },
    coverImage: {
      type: String,
      trim: true,
    },
    tags: {
      type: [String],
      default: [],
    },
    category: {
      type: String,
      trim: true,
      maxlength: [80, 'Category cannot exceed 80 characters'],
    },
    status: {
      type: String,
      enum: {
        values: ['draft', 'published'],
        message: 'Status must be draft or published',
      },
      default: 'draft',
    },
    publishedAt: {
      type: Date,
      default: null,
    },
    readingTime: {
      type: Number,
      min: [0, 'Reading time cannot be negative'],
    },
    author: {
      type: String,
      trim: true,
      default: 'Suraj',
      maxlength: [100, 'Author name cannot exceed 100 characters'],
    },
  },
  {
    timestamps: true,
  }
);

blogSchema.index({ status: 1 });
blogSchema.index({ publishedAt: -1 });
blogSchema.index({ category: 1 });
blogSchema.index({ status: 1, publishedAt: -1 });

const Blog = mongoose.model('Blog', blogSchema);

module.exports = Blog;
