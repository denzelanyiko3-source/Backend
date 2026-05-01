const Post = require('../models/Post');

const getAllPosts = async (req, res, next) => {
    try {
        const { author, search, sort, page = 1, limit = 10 } = req.query;

        // Build Query
        let query = {};

        if (author) {
            // author is an ObjectId; use exact match if valid, otherwise skip filter
            const mongoose = require('mongoose');
            if (mongoose.isValidObjectId(author)) {
                query.author = author;
            }
        }

        if (search) {
            query.$text = { $search: search };
        }

        // Build Sort
        let sortOption = { createdAt: -1 }; // Default sort by newest

        if (sort === 'oldest') {
            sortOption = { createdAt: 1 };
        } else if (sort === 'popular') {
            sortOption = { likes: -1 };
        }

        const skip = (page - 1) * limit;

        const posts = await Post.find(query)
            .populate('author', 'username')
            .sort(sortOption)
            .skip(skip)
            .limit(Number(limit));
        
        res.json(posts);
    } catch (error) {
        next(error);
    }
};

const getPostById = async (req, res, next) => {
    try {
        const post = await Post.findById(req.params.id).populate('author', 'username email');

        if (!post) {
            return res.status(404).json({ error: 'Post not found' });
        }

        res.json(post);
    } catch (error) {
        if (error.name === 'CastError') {
            return res.status(400).json({ error: 'Invalid post ID' });
        }
        next(error);
    }
};

const createPost = async (req, res, next) => {
    try {
        const { title, content, author, tags } = req.body;

        const post = new Post({
            title,
            content,
            author: req.user._id,
            tags
        });

        await post.save();

        await post.populate('author', 'username email');

        res.status(201).json(post);
    } catch (error) {
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(e => e.message);
            return res.status(400).json({ error: messages });
        }
        next(error);
    }
};

const updatePost = async (req, res, next) => {
    try {
        const post = await Post.findById(
            req.params.id);
            
        if (!post) {
            return res.status(404).json({ error: 'Post not found' });
        }

        if (post.author.toString() !== req.user.id.toString()) {
            return res.status(403).json({
                error: 'You can only edit your own posts'
            });
        }

         const { title, content, tags } = req.body;
        post.title = title || post.title;
        post.content = content || post.content;
        post.tags = tags || post.tags;
        
        await post.save();

        res.json(post);
    } catch (error) {
        next(error);
    }
};

const deletePost = async (req, res, next) => {
    try {
        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({ error: 'Post not found' });
        }

        // Only owner or admin can delete
        if (
            post.author.toString() !== req.user._id.toString() &&
            req.user.role !== 'admin'
        ) {
            return res.status(403).json({
                error: 'You can only delete your own posts'
            });
        }

        await Post.deleteOne({ _id: post._id });

        res.status(204).send();
    } catch (error) {
        next(error);
    }
};

const forceDelete = async (req, res, next) => {
    try {
        const post = await Post.findByIdAndDelete(req.params.id);

        if (!post) {
            return res.status(404).json({ error: 'Post not found' });
        }

        res.status(204).send();
    } catch (error) {
        next(error);
    }
};

const likePost = async (req, res, next) => {
    try {
        const post = await Post.findById(req.params.id);    

        if (!post) {
            return res.status(404).json({ error: 'Post not found' });
        }
        await post.like();

        res.json(post);
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getAllPosts,
    getPostById,
    createPost,
    updatePost,
    deletePost,
    forceDelete,
    likePost
};


