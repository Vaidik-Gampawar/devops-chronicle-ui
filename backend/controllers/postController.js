const Post = require('../models/Post');

// @desc    Get all posts (with optional filtering like ?status=published & ?category=Linux)
// @route   GET /api/posts
// @access  Public
exports.getPosts = async (req, res) => {
  try {
    const query = {};
    if (req.query.status) query.status = req.query.status;
    if (req.query.category) query.categories = req.query.category;
    
    if (req.query.search) {
      const searchRegex = new RegExp(req.query.search, 'i');
      query.$or = [
        { title: searchRegex },
        { content: searchRegex },
        { tags: searchRegex }
      ];
    }

    // Fetch and sort by newest first
    const posts = await Post.find(query).sort({ createdAt: -1 });
    res.status(200).json(posts);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching posts', error: error.message });
  }
};

// @desc    Get single post by slug and increment views
// @route   GET /api/posts/:slug
// @access  Public
exports.getPostBySlug = async (req, res) => {
  try {
    const post = await Post.findOne({ slug: req.params.slug });
    
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Increment views automatically when fetching a single post
    post.views += 1;
    await post.save();

    res.status(200).json(post);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching post', error: error.message });
  }
};

// @desc    Create new post
// @route   POST /api/posts
// @access  Private (Admin only)
exports.createPost = async (req, res) => {
  console.log('POST /api/posts - Body:', JSON.stringify(req.body, null, 2));
  try {
    // Basic validation to ensure slug is unique
    const existingPost = await Post.findOne({ slug: req.body.slug });
    if (existingPost) {
        return res.status(400).json({ message: 'A post with this URL slug already exists.' });
    }

    const post = await Post.create(req.body);
    res.status(201).json(post);
  } catch (error) {
    if (error.name === 'ValidationError') {
        const messages = Object.values(error.errors).map(val => val.message);
        return res.status(400).json({ message: `Validation Error: ${messages.join(', ')}`, errors: messages });
    }
    res.status(500).json({ message: 'Error creating post', error: error.message });
  }
};

// @desc    Update a post
// @route   PUT /api/posts/:id
// @access  Private (Admin only)
exports.updatePost = async (req, res) => {
  console.log('PUT /api/posts/:id - Body:', JSON.stringify(req.body, null, 2));
  try {
    // Check if updating the slug to something that already exists elsewhere
    if (req.body.slug) {
        const existingSlug = await Post.findOne({ slug: req.body.slug, _id: { $ne: req.params.id } });
        if (existingSlug) {
            return res.status(400).json({ message: 'Another post already uses this URL slug.' });
        }
    }

    const post = await Post.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    res.status(200).json(post);
  } catch (error) {
    if (error.name === 'ValidationError') {
        const messages = Object.values(error.errors).map(val => val.message);
        return res.status(400).json({ message: `Validation Error: ${messages.join(', ')}`, errors: messages });
    }
    res.status(500).json({ message: 'Error updating post', error: error.message });
  }
};

// @desc    Delete a post
// @route   DELETE /api/posts/:id
// @access  Private (Admin only)
exports.deletePost = async (req, res) => {
  try {
    const post = await Post.findByIdAndDelete(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    res.status(200).json({ message: 'Post removed successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting post', error: error.message });
  }
};

// @desc    Get dashboard stats
// @route   GET /api/posts/stats
// @access  Private (Admin only)
exports.getStats = async (req, res) => {
  console.log('getStats called');
  try {
    const totalPosts = await Post.countDocuments({});
    
    // Aggregate total views
    const viewsData = await Post.aggregate([
      { $group: { _id: null, total: { $sum: "$views" } } }
    ]);
    const totalViews = viewsData.length > 0 ? viewsData[0].total : 0;

    // Fetch posts to calculate avg read time (since it's stored as "X min read")
    const posts = await Post.find({}, 'readTime');
    let totalMinutes = 0;
    posts.forEach(p => {
      const match = (p.readTime || "").match(/(\d+)/);
      if (match) totalMinutes += parseInt(match[1]);
    });
    const avgReadTime = posts.length > 0 ? (totalMinutes / posts.length).toFixed(1) : 0;

    res.status(200).json({
      totalPosts,
      totalViews,
      avgReadTime: `${avgReadTime}m`,
      subscribers: 0 // Placeholder
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching stats', error: error.message });
  }
};

