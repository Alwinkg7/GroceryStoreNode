import express from "express";
import {
  getPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
} from "../controllers/postController.js";
import {
  getCommentsByPost,
  createComment,
} from "../controllers/CommentController.js";
import Post from "../models/Posts.js";
import { protect } from '../middleware/authMiddleware.js'

const router = express.Router();

router.get("/", getPosts);           // GET /api/posts
router.get("/:id", getPostById);     // GET /api/posts/:id

router.post("/", protect, createPost);        // POST /api/posts
router.put("/:id",protect, updatePost);      // PUT /api/posts/:id
router.delete("/:id",protect, deletePost);   // DELETE /api/posts/:id

// Get comments for a post
router.get("/:id/comments", getCommentsByPost);

// Add a comment to a post
router.post("/:id/comments", createComment);

// Like a post
router.post("/:id/like", async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    if (!post.likes.includes(userId)) post.likes.push(userId);
    await post.save();
    res.json({ likes: post.likes });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// Unlike a post
router.post("/:id/unlike", async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    post.likes = post.likes.filter((id) => id !== userId);
    await post.save();
    res.json({ likes: post.likes });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

export default router;
