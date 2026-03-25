import { PrismaClient } from "@prisma/client";
import { AppError } from "../utils/errorHandler.js";
const prisma = new PrismaClient();

async function addComment(req, res, next) {
  try {
    const postId = parseInt(req.params.postId);
    const { content } = req.body;
    const userId = req.user.id;

    const post = await prisma.post.findUnique({
      where: { id: parseInt(postId) },
    });

    if (!post) {
      return next(new AppError("Post Not Found", 404));
    }

    const comment = await prisma.comment.create({
      data: {
        content,
        postId,
        authorId: parseInt(userId),
      },
      include: {
        user: { select: { name: true } },
      },
    });

    res
      .status(201)
      .json({ message: "Comment added successfully", comment, post });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function getCommentsByPostId(req, res, next) {
  try {
    const postId = parseInt(req.params.postId);

    const post = await prisma.post.findUnique({
      where: { id: parseInt(postId) },
    });
    if (!post) {
      return next(new AppError("Post Not Found", 404));
    }

    const comments = await prisma.comment.findMany({
      where: { postId },
      include: {
        user: { select: { name: true } },
      },
    });
    if (comments.length === 0) {
      return next(new AppError("No comments found for this post", 404));
    }
    res.json(comments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function editComment(req, res, next) {
  try {
    const { commentId } = req.params;
    const { content } = req.body;
    const userId = req.user.id;
    const roleId = req.user.roleId;

    const comment = await prisma.comment.findUnique({
      where: { id: parseInt(commentId) },
    });
    if (!comment) {
      return next(new AppError("Comment Not Found", 404));
    }
    if (comment.authorId !== parseInt(userId) && roleId !== 1) {
      return next(new AppError("Unauthorized to edit this comment", 403));
    }
    const updatedComment = await prisma.comment.update({
      where: { id: parseInt(commentId) },
      data: { content },
      include: { user: { select: { name: true } } },
    });
    res.json({
      message: "Comment updated successfully",
      updatedComment,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function deleteComment(req, res, next) {
  try {
    const { commentId } = req.params;
    const userId = req.user.id;
    const roleId = req.user.roleId;
    const comment = await prisma.comment.findUnique({
      where: { id: parseInt(commentId) },
    });
    if (!comment) {
      return next(new AppError("Comment Not Found", 404));
    }
    if (comment.authorId !== parseInt(userId) && roleId !== 1) {
      return next(new AppError("Unauthorized to delete this comment", 403));
    }
    await prisma.comment.delete({
      where: { id: parseInt(commentId) },
    });

    res.json({ message: "Comment deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

export { addComment, getCommentsByPostId, editComment, deleteComment };
