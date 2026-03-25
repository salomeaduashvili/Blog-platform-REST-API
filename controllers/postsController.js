import { PrismaClient } from "@prisma/client";
import { AppError } from "../utils/errorHandler.js";
const prisma = new PrismaClient();

async function getAllPosts(req, res) {
  try {
    const posts = await prisma.post.findMany({
      include: { user: { select: { name: true } } },
    });
    res.json(posts);
  } catch (err) {
    console.error("Error executing query", err.stack);
    res.status(500).json({ error: "Internal Server Error" });
  }
}
async function getPostById(req, res, next) {
  try {
    const { id } = req.params;
    const post = await prisma.post.findUnique({
      where: { id: parseInt(id) },

      include: { user: { select: { name: true } } },
    });
    if (!post) {
      return next(new AppError("Post Not Found", 404));
    }
    res.json(post);
  } catch (error) {
    console.log("Error executing query");
    res.status(500).json({ error: "Internal Server Error" });
  }
}

async function createPost(req, res) {
  try {
    const authorId = req.user.id;
    const image = req.file ? req.file.path : null;
    const { content, title } = req.body;
    const post = await prisma.post.create({
      data: {
        content,
        title,
        authorId,
        image,
      },
    });
    res.status(201).json(post);
  } catch (error) {
    console.error("Error executing query:", error);
    res.status(500).json({ error: error.message });
  }
}

async function updatePost(req, res, next) {
  try {
    const authorId = req.user.id;
    const roleId = req.user.roleId;
    const { id } = req.params;
    const { content, title } = req.body;

    const post = await prisma.post.findUnique({
      where: { id: parseInt(id) },
    });

    if (!post) {
      return next(new AppError("Post Not Found", 404));
    }

    if (post.authorId !== parseInt(authorId) && roleId !== 1) {
      return next(new AppError("Unauthorized to edit this post", 403));
    }

    await prisma.post.update({
      where: { id: parseInt(id) },
      data: { content, title, updatedAt: new Date() },
    });

    res.json(post);
  } catch (error) {
    console.error("Error executing query:", error);
    res.status(500).json({ error: error.message });
  }
}

async function deletePost(req, res, next) {
  try {
    const authorId = req.user.id;
    const roleId = req.user.roleId;
    const { id } = req.params;
    const post = await prisma.post.findUnique({
      where: { id: parseInt(id) },
    });

    if (!post) {
      return next(new AppError("Post Not Found", 404));
    }
    if (post.authorId !== parseInt(authorId) && roleId !== 1) {
      return next(new AppError("Unauthorized to delete this post", 403));
    }

    await prisma.post.delete({
      where: { id: parseInt(id) },
    });
    res.json({ message: "Post deleted successfully" });
  } catch (error) {
    console.error("Error executing query:", error);
    res.status(500).json({ error: error.message });
  }
}

export { getAllPosts, getPostById, updatePost, createPost, deletePost };
