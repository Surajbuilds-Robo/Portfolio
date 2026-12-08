require('dotenv').config();

const assert = require('assert');
const mongoose = require('mongoose');
const connectDatabase = require('../config/database');

const Admin = require('../models/Admin');
const Project = require('../models/Project');
const Blog = require('../models/Blog');
const Message = require('../models/Message');

const hasUniqueIndex = (model, field) => {
  const indexes = model.schema.indexes();
  return indexes.some(
    ([fields, options]) => fields[field] === 1 && options && options.unique === true
  );
};

const getValidationError = async (doc) => {
  try {
    await doc.validate();
    return null;
  } catch (error) {
    return error;
  }
};

const runValidation = async () => {
  const suffix = Date.now();
  const createdIds = {
    admin: null,
    project: null,
    blog: null,
    message: null,
  };

  try {
    // 1. Verify all four models import successfully
    assert(Admin && Admin.modelName === 'Admin', 'Admin model failed to import');
    assert(Project && Project.modelName === 'Project', 'Project model failed to import');
    assert(Blog && Blog.modelName === 'Blog', 'Blog model failed to import');
    assert(Message && Message.modelName === 'Message', 'Message model failed to import');
    console.log('[PASS] 1. All four models imported successfully.');

    // 2. Verify schema definitions & 3. Required field validation
    const adminErr = await getValidationError(new Admin({}));
    assert(adminErr && adminErr.errors.name, 'Admin.name required validation failed');
    assert(adminErr.errors.email, 'Admin.email required validation failed');
    assert(adminErr.errors.passwordHash, 'Admin.passwordHash required validation failed');

    const projectErr = await getValidationError(new Project({}));
    assert(projectErr && projectErr.errors.title, 'Project.title required validation failed');
    assert(projectErr.errors.slug, 'Project.slug required validation failed');
    assert(projectErr.errors.description, 'Project.description required validation failed');

    const blogErr = await getValidationError(new Blog({}));
    assert(blogErr && blogErr.errors.title, 'Blog.title required validation failed');
    assert(blogErr.errors.slug, 'Blog.slug required validation failed');
    assert(blogErr.errors.content, 'Blog.content required validation failed');

    const messageErr = await getValidationError(new Message({}));
    assert(messageErr && messageErr.errors.name, 'Message.name required validation failed');
    assert(messageErr.errors.email, 'Message.email required validation failed');
    assert(messageErr.errors.subject, 'Message.subject required validation failed');
    assert(messageErr.errors.message, 'Message.message required validation failed');
    console.log('[PASS] 2 & 3. Schema definitions and required field validations passed.');

    // 4. Enum & format validation
    const badAdmin = await getValidationError(
      new Admin({
        name: 'Test',
        email: 'bad-email',
        passwordHash: 'hash',
        role: 'superadmin',
      })
    );
    assert(badAdmin && badAdmin.errors.role, 'Admin.role enum validation failed');
    assert(badAdmin.errors.email, 'Admin.email format validation failed');

    const badProject = await getValidationError(
      new Project({
        title: 'Test',
        slug: 'test',
        description: 'Desc',
        status: 'invalid',
      })
    );
    assert(badProject && badProject.errors.status, 'Project.status enum validation failed');

    const badBlog = await getValidationError(
      new Blog({
        title: 'Test',
        slug: 'test',
        content: 'Body',
        status: 'archived',
      })
    );
    assert(badBlog && badBlog.errors.status, 'Blog.status enum validation failed');

    const badMessage = await getValidationError(
      new Message({
        name: 'Visitor',
        email: 'not-an-email',
        subject: 'Hello',
        message: 'Body',
        status: 'deleted',
      })
    );
    assert(badMessage && badMessage.errors.status, 'Message.status enum validation failed');
    assert(badMessage.errors.email, 'Message.email format validation failed');
    console.log('[PASS] 4. Enum and email format validations passed.');

    // 5. Unique indexes defined in schemas
    assert(hasUniqueIndex(Admin, 'email'), 'Admin.email unique index missing');
    assert(hasUniqueIndex(Project, 'slug'), 'Project.slug unique index missing');
    assert(hasUniqueIndex(Blog, 'slug'), 'Blog.slug unique index missing');
    console.log('[PASS] 5. Unique indexes are defined on Admin.email, Project.slug, Blog.slug.');

    // Connect to MongoDB for live persistence checks (timestamps, indexes, select: false)
    await connectDatabase();

    await Promise.all([
      Admin.syncIndexes(),
      Project.syncIndexes(),
      Blog.syncIndexes(),
      Message.syncIndexes(),
    ]);
    console.log('[PASS] Indexes synced with MongoDB.');

    // 6. Timestamps & 7. passwordHash exclusion on live documents
    const tempAdmin = await Admin.create({
      name: 'Temp Validation Admin',
      email: `validation-admin-${suffix}@example.com`,
      passwordHash: '$2b$10$temporaryvalidationhashplaceholder',
    });
    createdIds.admin = tempAdmin._id;
    assert(tempAdmin.createdAt instanceof Date, 'Admin.createdAt missing');
    assert(tempAdmin.updatedAt instanceof Date, 'Admin.updatedAt missing');

    const queriedAdmin = await Admin.findById(tempAdmin._id);
    assert(queriedAdmin !== null, 'Temp Admin should be retrievable');
    assert(
      queriedAdmin.passwordHash === undefined,
      'Admin.passwordHash must be excluded from normal queries'
    );

    const queriedAdminWithHash = await Admin.findById(tempAdmin._id).select('+passwordHash');
    assert(
      typeof queriedAdminWithHash.passwordHash === 'string',
      'Admin.passwordHash should be selectable explicitly when needed'
    );

    const tempProject = await Project.create({
      title: 'Temp Validation Project',
      slug: `temp-validation-project-${suffix}`,
      description: 'Temporary project for schema validation.',
      technologies: ['Node.js', 'MongoDB'],
      gallery: [{ url: 'https://example.com/image.png', caption: 'Preview', alt: 'Preview' }],
      status: 'draft',
    });
    createdIds.project = tempProject._id;
    assert(tempProject.createdAt instanceof Date, 'Project.createdAt missing');
    assert(tempProject.updatedAt instanceof Date, 'Project.updatedAt missing');

    const tempBlog = await Blog.create({
      title: 'Temp Validation Post',
      slug: `temp-validation-post-${suffix}`,
      content: 'Temporary blog content for schema validation.',
      tags: ['architecture'],
      status: 'draft',
    });
    createdIds.blog = tempBlog._id;
    assert(tempBlog.createdAt instanceof Date, 'Blog.createdAt missing');
    assert(tempBlog.updatedAt instanceof Date, 'Blog.updatedAt missing');
    assert(tempBlog.author === 'Suraj', 'Blog.author default should be Suraj');

    const tempMessage = await Message.create({
      name: 'Temp Visitor',
      email: `visitor-${suffix}@example.com`,
      subject: 'Validation Check',
      message: 'Temporary message for schema validation.',
    });
    createdIds.message = tempMessage._id;
    assert(tempMessage.createdAt instanceof Date, 'Message.createdAt missing');
    assert(tempMessage.updatedAt instanceof Date, 'Message.updatedAt missing');
    assert(tempMessage.status === 'unread', 'Message.status default should be unread');

    console.log('[PASS] 6. Timestamps verified on all four models.');
    console.log('[PASS] 7. passwordHash excluded from normal queries.');
    console.log('\nAll database model validation checks passed.');
  } finally {
    // Clean up only the temporary test records created during this run
    const cleanupTasks = [];
    if (createdIds.admin) cleanupTasks.push(Admin.deleteOne({ _id: createdIds.admin }));
    if (createdIds.project) cleanupTasks.push(Project.deleteOne({ _id: createdIds.project }));
    if (createdIds.blog) cleanupTasks.push(Blog.deleteOne({ _id: createdIds.blog }));
    if (createdIds.message) cleanupTasks.push(Message.deleteOne({ _id: createdIds.message }));

    if (cleanupTasks.length > 0) {
      await Promise.all(cleanupTasks);
      console.log('Temporary test records cleaned up.');
    }

    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
};

runValidation().catch((error) => {
  console.error(`Validation failed: ${error.message}`);
  process.exit(1);
});
