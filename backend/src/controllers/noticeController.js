import Notice from '../models/Notice.js';
import Section from '../models/Section.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listNotices = asyncHandler(async (req, res) => {
  const notices = await Notice.find({ admin: req.admin._id }).populate('section', 'name').sort({ publishAt: -1 }).limit(100);
  res.json({ notices });
});

export const createNotice = asyncHandler(async (req, res) => {
  const { audience = 'all', section } = req.body;
  if (audience === 'section') {
    const ownedSection = await Section.exists({ _id: section, admin: req.admin._id });
    if (!ownedSection) return res.status(400).json({ message: 'Choose a valid batch for this notice.' });
  }
  const notice = await Notice.create({ ...req.body, audience, section: audience === 'section' ? section : null, admin: req.admin._id });
  await notice.populate('section', 'name');
  res.status(201).json({ notice });
});
