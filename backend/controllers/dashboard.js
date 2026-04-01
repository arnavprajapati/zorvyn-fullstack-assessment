import TryCatch from "../middlewares/TryCatch.js";
import { Record } from "../models/Record.js";
import mongoose from "mongoose";

export const getSummary = TryCatch(async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.user._id.toString());

  const result = await Record.aggregate([
    { $match: { user: userId, isDeleted: false } },
    {
      $group: {
        _id: null,
        totalIncome: {
          $sum: { $cond: [{ $eq: ["$type", "income"] }, "$amount", 0] },
        },
        totalExpenses: {
          $sum: { $cond: [{ $eq: ["$type", "expense"] }, "$amount", 0] },
        },
        recordCount: { $sum: 1 },
      },
    },
  ]);

  const summary = result[0] || {
    totalIncome: 0,
    totalExpenses: 0,
    recordCount: 0,
  };

  res.json({
    totalIncome: summary.totalIncome,
    totalExpenses: summary.totalExpenses,
    netBalance: summary.totalIncome - summary.totalExpenses,
    recordCount: summary.recordCount,
  });
});

export const getCategoryTotals = TryCatch(async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.user._id.toString());

  const totals = await Record.aggregate([
    { $match: { user: userId, isDeleted: false } },
    {
      $group: {
        _id: { category: "$category", type: "$type" },
        total: { $sum: "$amount" },
        count: { $sum: 1 },
      },
    },
    {
      $project: {
        _id: 0,
        category: "$_id.category",
        type: "$_id.type",
        total: 1,
        count: 1,
      },
    },
    { $sort: { total: -1 } },
  ]);

  res.json({ categoryTotals: totals });
});

export const getRecentActivity = TryCatch(async (req, res) => {
  const userId = req.user._id;
  const limit = Math.min(parseInt(req.query.limit) || 10, 50);

  const recent = await Record.find({ user: userId, isDeleted: false })
    .sort({ date: -1, createdAt: -1 })
    .limit(limit)
    .select("amount type category date notes");

  res.json({ recent });
});

export const getMonthlyTrends = TryCatch(async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.user._id.toString());
  const months = Math.min(parseInt(req.query.months) || 12, 24);

  const startDate = new Date();
  startDate.setMonth(startDate.getMonth() - months);
  startDate.setDate(1);
  startDate.setHours(0, 0, 0, 0);

  const trends = await Record.aggregate([
    {
      $match: {
        user: userId,
        isDeleted: false,
        date: { $gte: startDate },
      },
    },
    {
      $group: {
        _id: {
          year: { $year: "$date" },
          month: { $month: "$date" },
        },
        income: {
          $sum: { $cond: [{ $eq: ["$type", "income"] }, "$amount", 0] },
        },
        expenses: {
          $sum: { $cond: [{ $eq: ["$type", "expense"] }, "$amount", 0] },
        },
        count: { $sum: 1 },
      },
    },
    {
      $project: {
        _id: 0,
        year: "$_id.year",
        month: "$_id.month",
        income: 1,
        expenses: 1,
        net: { $subtract: ["$income", "$expenses"] },
        count: 1,
      },
    },
    { $sort: { year: 1, month: 1 } },
  ]);

  res.json({ trends });
});

export const getWeeklyTrends = TryCatch(async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.user._id.toString());
  const weeks = Math.min(parseInt(req.query.weeks) || 8, 52);

  const startDate = new Date();
  startDate.setDate(startDate.getDate() - weeks * 7);
  startDate.setHours(0, 0, 0, 0);

  const trends = await Record.aggregate([
    {
      $match: {
        user: userId,
        isDeleted: false,
        date: { $gte: startDate },
      },
    },
    {
      $group: {
        _id: {
          year: { $isoWeekYear: "$date" },
          week: { $isoWeek: "$date" },
        },
        income: {
          $sum: { $cond: [{ $eq: ["$type", "income"] }, "$amount", 0] },
        },
        expenses: {
          $sum: { $cond: [{ $eq: ["$type", "expense"] }, "$amount", 0] },
        },
        count: { $sum: 1 },
      },
    },
    {
      $project: {
        _id: 0,
        year: "$_id.year",
        week: "$_id.week",
        income: 1,
        expenses: 1,
        net: { $subtract: ["$income", "$expenses"] },
        count: 1,
      },
    },
    { $sort: { year: 1, week: 1 } },
  ]);

  res.json({ trends });
});
