import TryCatch from "../middlewares/TryCatch.js";
import { Record } from "../models/Record.js";
import { createRecordSchema, updateRecordSchema } from "../config/zod.js";
import sanitize from "mongo-sanitize";

export const createRecord = TryCatch(async (req, res) => {
  const sanitizedBody = sanitize(req.body);

  const validation = createRecordSchema.safeParse(sanitizedBody);

  if (!validation.success) {
    const firstError =
      validation.error.issues?.[0]?.message || "Validation failed";
    return res.status(400).json({ message: firstError });
  }

  const { amount, type, category, date, notes } = validation.data;

  const record = await Record.create({
    user: req.user._id,
    amount,
    type,
    category,
    date: new Date(date),
    notes,
  });

  res.status(201).json({
    message: "Record created successfully",
    record,
  });
});

export const getRecords = TryCatch(async (req, res) => {
  const filter = { user: req.user._id, isDeleted: false };

  // filter by type
  if (req.query.type && ["income", "expense"].includes(req.query.type)) {
    filter.type = req.query.type;
  }

  // filter by category
  if (req.query.category) {
    filter.category = sanitize(req.query.category);
  }

  // filter by date range
  if (req.query.startDate || req.query.endDate) {
    filter.date = {};
    if (req.query.startDate) {
      filter.date.$gte = new Date(req.query.startDate);
    }
    if (req.query.endDate) {
      filter.date.$lte = new Date(req.query.endDate);
    }
  }

  const page = parseInt(req.query.page) || 1;
  const limit = Math.min(parseInt(req.query.limit) || 20, 100);
  const skip = (page - 1) * limit;

  const [records, total] = await Promise.all([
    Record.find(filter).sort({ date: -1 }).skip(skip).limit(limit),
    Record.countDocuments(filter),
  ]);

  res.json({
    records,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

export const updateRecord = TryCatch(async (req, res) => {
  const sanitizedBody = sanitize(req.body);

  const validation = updateRecordSchema.safeParse(sanitizedBody);

  if (!validation.success) {
    const firstError =
      validation.error.issues?.[0]?.message || "Validation failed";
    return res.status(400).json({ message: firstError });
  }

  const record = await Record.findOne({
    _id: req.params.id,
    user: req.user._id,
    isDeleted: false,
  });

  if (!record) {
    return res.status(404).json({ message: "Record not found" });
  }

  const { amount, type, category, date, notes } = validation.data;

  if (amount !== undefined) record.amount = amount;
  if (type !== undefined) record.type = type;
  if (category !== undefined) record.category = category;
  if (date !== undefined) record.date = new Date(date);
  if (notes !== undefined) record.notes = notes;

  await record.save();

  res.json({
    message: "Record updated successfully",
    record,
  });
});

export const deleteRecord = TryCatch(async (req, res) => {
  const record = await Record.findOne({
    _id: req.params.id,
    user: req.user._id,
    isDeleted: false,
  });

  if (!record) {
    return res.status(404).json({ message: "Record not found" });
  }

  record.isDeleted = true;
  record.deletedAt = new Date();
  await record.save();

  res.json({ message: "Record deleted successfully" });
});
