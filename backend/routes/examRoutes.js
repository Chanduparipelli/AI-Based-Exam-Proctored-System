import express from "express";
import asyncHandler from "express-async-handler";
import { protect } from "../middleware/authMiddleware.js";
import {
  createExam,
  DeleteExamById,
  getExams,
} from "../controllers/examController.js";
import {
  createQuestion,
  getQuestionsByExamId,
} from "../controllers/quesController.js";
import {
  getCheatingLogsByExamId,
  saveCheatingLog,
} from "../controllers/cheatingLogController.js";
import CodingQuestion from "../models/codingQuestionModel.js"; // import coding question model

const examRoutes = express.Router();

// Exam CRUD routes
examRoutes.route("/exam").get(protect, getExams).post(protect, createExam);
examRoutes.route("/exam/:examId").post(protect, DeleteExamById);

// MCQ routes
examRoutes.route("/exam/questions").post(protect, createQuestion);
examRoutes.route("/exam/questions/:examId").get(protect, getQuestionsByExamId);

// Coding routes
examRoutes.route("/coding/questions/:examId").get(protect, asyncHandler(async (req, res) => {
  const { examId } = req.params;
  const codingQuestions = await CodingQuestion.find({ examId });
  res.status(200).json(codingQuestions);
}));

// **New route:** Get all questions (MCQs + Coding) for an exam
examRoutes.route("/exam/full/:examId").get(protect, asyncHandler(async (req, res) => {
  const { examId } = req.params;

  // Fetch MCQs
  const mcqQuestions = await getQuestionsByExamIdHelper(examId);

  // Fetch coding questions
  const codingQuestions = await CodingQuestion.find({ examId });

  res.status(200).json({ examId, mcqQuestions, codingQuestions });
}));

// Helper function to fetch MCQs
async function getQuestionsByExamIdHelper(examId) {
  const Question = await import("../models/quesModel.js");
  return await Question.default.find({ examId });
}

// Cheating log routes
examRoutes.route("/cheatingLogs/:examId").get(protect, getCheatingLogsByExamId);
examRoutes.route("/cheatingLogs/").post(protect, saveCheatingLog);

export default examRoutes;
