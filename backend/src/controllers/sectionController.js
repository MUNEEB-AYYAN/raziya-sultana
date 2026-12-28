import Section from '../models/Section.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listSections = asyncHandler(async (req, res) => {
  const sections = await Section.find({ admin: req.admin._id }).sort({ createdAt: -1 });
  res.json({ sections });
});
export const createSection = asyncHandler(async (req, res) => {
  const section = await Section.create({ ...req.body, admin: req.admin._id });
  res.status(201).json({ section });
});
export const updateSection = asyncHandler(async (req, res) => {
  const section = await Section.findOneAndUpdate({ _id: req.params.id, admin: req.admin._id }, req.body, { new: true, runValidators: true });
  if (!section) return res.status(404).json({ message: 'Batch not found.' });
  res.json({ section });
});
export const deleteSection = asyncHandler(async (req, res) => {
  const section = await Section.findOneAndDelete({ _id: req.params.id, admin: req.admin._id });
  if (!section) return res.status(404).json({ message: 'Batch not found.' });
  res.json({ message: 'Batch deleted.' });
});
