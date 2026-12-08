const mongoose = require('mongoose');

const galleryImageSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: [true, 'Gallery image URL is required'],
      trim: true,
    },
    caption: {
      type: String,
      trim: true,
      default: '',
      maxlength: [200, 'Caption cannot exceed 200 characters'],
    },
    alt: {
      type: String,
      trim: true,
      default: '',
      maxlength: [200, 'Alt text cannot exceed 200 characters'],
    },
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Project title is required'],
      trim: true,
      maxlength: [150, 'Project title cannot exceed 150 characters'],
    },
    slug: {
      type: String,
      required: [true, 'Project slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: [160, 'Project slug cannot exceed 160 characters'],
    },
    tagline: {
      type: String,
      trim: true,
      maxlength: [250, 'Tagline cannot exceed 250 characters'],
    },
    description: {
      type: String,
      required: [true, 'Project description is required'],
      trim: true,
    },
    problemStatement: {
      type: String,
      trim: true,
    },
    solution: {
      type: String,
      trim: true,
    },
    technologies: {
      type: [String],
      default: [],
    },
    category: {
      type: String,
      trim: true,
      maxlength: [80, 'Category cannot exceed 80 characters'],
    },
    coverImage: {
      type: String,
      trim: true,
    },
    gallery: {
      type: [galleryImageSchema],
      default: [],
    },
    githubUrl: {
      type: String,
      trim: true,
    },
    liveDemoUrl: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: {
        values: ['draft', 'published', 'archived'],
        message: 'Status must be draft, published, or archived',
      },
      default: 'draft',
    },
    featured: {
      type: Boolean,
      default: false,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
    startDate: {
      type: Date,
    },
    completionDate: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

projectSchema.index({ status: 1 });
projectSchema.index({ featured: 1 });
projectSchema.index({ status: 1, featured: 1, displayOrder: 1 });

const Project = mongoose.model('Project', projectSchema);

module.exports = Project;
