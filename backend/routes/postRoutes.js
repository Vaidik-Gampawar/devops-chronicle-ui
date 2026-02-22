const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');
const { protect } = require('../middleware/authMiddleware');

// Public routes for fetching posts
router.get('/stats', postController.getStats);
router.get('/', postController.getPosts);
router.get('/:slug', postController.getPostBySlug);


// Protected Admin routes for writing posts
router.post('/', protect, postController.createPost);
router.put('/:id', protect, postController.updatePost);
router.delete('/:id', protect, postController.deletePost);

module.exports = router;
