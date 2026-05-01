const express = require('express');
const router = express.Router();
const postsController = require('../src/controllers/postsController');
const commentsController = require('../src/controllers/commentsController');
const { protect, optionalAuth, restrictTo } = require('../src/middleware/auth');

router.get('/', postsController.getAllPosts);
router.get('/:id', postsController.getPostById);


router.post('/', protect, postsController.createPost);
router.put('/:id', protect, postsController.updatePost);
router.delete('/:id', protect, postsController.deletePost);


router.delete('/:id/force', protect, restrictTo('admin'), postsController.forceDelete);

router.put('/:id/like', protect, postsController.likePost);

router.get('/:postId/comments', commentsController.getComments);
router.post('/:postId/comments', protect, commentsController.createComment);
router.delete('/:postId/comments/:commentId', protect, commentsController.deleteComment);

module.exports = router;
