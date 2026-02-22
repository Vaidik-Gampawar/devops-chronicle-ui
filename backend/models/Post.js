const mongoose = require('mongoose');

const PostSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a title'],
    trim: true
  },
  slug: {
    // e.g. "my-first-post"
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  content: {
    // Markdown or HTML payload
    type: String,
    required: [true, 'Please add some content']
  },
  categories: {
    type: [String],
    validate: {
      validator: function(v) {
        return v && v.length > 0;
      },
      message: 'Please select at least one category'
    },
    required: [true, 'Categories are required']
  },
  tags: {
    // Array of string labels e.g. ["docker", "networking"]
    type: [String],
    default: []
  },
  featuredImage: {
    // Path to the multer-uploaded image
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['draft', 'published'],
    default: 'draft'
  },
  views: {
    type: Number,
    default: 0
  },
  readTime: {
    // e.g., "5 min read"
    type: String,
    default: '3 min read'
  }
}, {
  timestamps: true // adds createdAt, updatedAt
});

module.exports = mongoose.model('Post', PostSchema);
