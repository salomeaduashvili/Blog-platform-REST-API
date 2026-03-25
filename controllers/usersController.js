import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import sendEmail from "../utils/emailService.js";
import { AppError } from "../utils/errorHandler.js";
const prisma = new PrismaClient();

async function getAllUsers(req, res) {
  try {
    const users = await prisma.user.findMany({
      include: { role: { select: { name: true } } },
    });
    res.json(users);
  } catch (err) {
    console.error("Error executing query", err.stack);
    res.status(500).json({ error: "Internal Server Error" });
  }
}

async function updateUser(req, res, next) {
  try {
    const userId = req.user.id;
    const { name } = req.body;
    if (req.file) {
      const user = await prisma.user.update({
        where: { id: parseInt(userId) },
        data: { name, profileImage: req.file.path },
      });
      if (!user) {
        return next(new AppError("user Not Found", 404));
      }
      res.json(user);
    } else if (!req.file) {
      const user = await prisma.user.update({
        where: { id: parseInt(userId) },
        data: { name },
      });
      if (!user) {
        return next(new AppError("user Not Found", 404));
      }
      res.json(user);
    }
  } catch (error) {
    console.error("Error executing query:", error);
    res.status(500).json({ error: error.message });
  }
}

async function uploadProfilePicture(req, res, next) {
  try {
    const userId = req.user.id;

    if (!req.file) {
      return next(new AppError("No file uploaded", 400));
    }
    const user = await prisma.user.update({
      where: { id: parseInt(userId) },
      data: { profileImage: req.file.path },
    });

    res.json(user, { message: "Profile picture uploaded successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function userProfile(req, res, next) {
  try {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({
      where: { email },
      include: { role: { select: { name: true } } },
    });

    if (!user) {
      return next(new AppError("User Not Found", 404));
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return next(new AppError("Invalid Password", 401));
    }

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
      expiresIn: "2h",
    });

    delete user.password;
    res.json({
      token,
      message: "User profile Information sent successfully",
      user,
    });
  } catch (error) {
    console.error("Error fetching user profile:", error);
    res.status(500).json({ error: error.message });
  }
}

async function forgotPassword(req, res, next) {
  try {
    const email = req.body.email;
    const user = await prisma.user.findUnique({
      where: { email },
    });
    if (!user) {
      return next(new AppError("User Not Found", 404));
    }
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);
    await prisma.user.update({
      where: { id: user.id },
      data: { otpCode, otpExpiresAt: otpExpiry },
    });
    try {
      await sendEmail(
        email,
        "Password Reset OTP",
        `<h1>Password Reset OTP Code</h1>
       <p>You requested a password reset. Use the following OTP code to reset your password:</p>
       <h2 style="color: #4CAF50; font-size: 32px; letter-spacing: 5px; text-align: center;">${otpCode}</h2>
       <p>This code will expire in 10 minutes.</p>
       <p>If you didn't request this, please ignore this email.</p>`,
      );
    } catch (error) {
      console.error("Error sending email:", error);
      return res.status(500).json({ message: "Failed to send OTP email" });
    }

    res.json({ message: "OTP sent to email" });
  } catch (error) {
    console.error("Error with OTP:", error);
    res.status(500).json({ error: error.message });
  }
}

async function resetPassword(req, res, next) {
  try {
    const { email, otpCode, newPassword } = req.body;
    const user = await prisma.user.findUnique({
      where: { email },
    });
    if (!user) {
      return next(new AppError("User Not Found", 404));
    }
    if (user.otpAttempts >= 5) {
      setTimeout(
        async () => {
          await prisma.user.update({
            where: { id: user.id },
            data: { otpAttempts: 0 },
          });
        },
        10 * 60 * 1000,
      );
      return res
        .status(400)
        .json({ message: "Too many OTP attempts. Please try again later." });
    }

    if (user.otpCode !== otpCode || user.otpExpiresAt < new Date()) {
      await prisma.user.update({
        where: { id: user.id },
        data: { otpAttempts: user.otpAttempts + 1 },
      });
      return next(new AppError("Invalid or expired OTP code", 400));
    }
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        otpCode: null,
        otpExpiresAt: null,
        otpAttempts: 0,
      },
    });
    res.json({ message: "Password reset successful" });
  } catch (error) {
    console.error("Error resetting password:", error);
    res.status(500).json({ error: error.message });
  }
}

export {
  getAllUsers,
  updateUser,
  userProfile,
  forgotPassword,
  resetPassword,
  uploadProfilePicture,
};
