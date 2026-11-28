const Resume = require('../models/resume');
const Template = require('../models/templates');
const BigPromise = require('../middleware/bigpromise');
const crypto = require('crypto');
const RESUME_FONTS = require('../config/resumeFonts');

const uid = () => crypto.randomBytes(6).toString('hex');

exports.createResume = BigPromise(async (req, res, next) => {
    const { templateId, title } = req.body;

    if (typeof templateId !== 'string' || !templateId.trim()) {
        return res.status(400).json({
            success: false,
            message: 'Template ID is required'
        });
    }

    const template = await Template.findOne({ templateId });

    if (!template) {
        return res.status(404).json({ message: "Template not found" });
    }

    const blocks = template.defaultBlocks.map((block) => ({
        ...block,
        id: uid(),
        alignment: block.alignment || (block.type === 'HEADER' ? 'center' : 'left')
    }));

    const resume = await Resume.create({
        userId: req.user._id,
        templateId,
        templateName: template.name,
        title: title || 'My Resume',
        fontFamily: RESUME_FONTS.includes(template.theme?.fontFamily)
            ? template.theme.fontFamily
            : 'Inter',
        blocks
    });

    return res.status(201).json({
        success: true,
        resume
    });
});

exports.getResume = BigPromise(async (req, res, next) => {
    const userResumes = await Resume.find({ userId: req.user._id }).select('_id title templateName accentColor fontFamily updatedAt blocks');

    return res.status(200).json({
        success: true,
        resumes: userResumes
    });
});

exports.getResumebyId = BigPromise(async (req, res, next) => {
    const resume = await Resume.findOne({ _id: req.params.id, userId: req.user._id });

    if (!resume) {
        return res.status(404).json({ message: "Resume not found" });
    }

    return res.status(200).json({
        success: true,
        resume
    });
});

exports.updateBlocks = BigPromise(async (req, res, next) => {
    const { blocks } = req.body;

    if (!Array.isArray(blocks)) {
        return res.status(400).json({ message: "Blocks must be an array" });
    }

    const resume = await Resume.findOneAndUpdate(
        { _id: req.params.id, userId: req.user._id },
        { blocks },
        { new: true }
    );

    if (!resume) {
        return res.status(404).json({ message: "Resume not found" });
    }

    return res.status(200).json({
        success: true,
        resume
    });
});

exports.updateBlockData = BigPromise(async (req, res, next) => {
    const { id: resumeId, blockId } = req.params;
    const { data } = req.body;

    if (typeof data !== 'object' || data === null || Array.isArray(data)) {
        return res.status(400).json({ message: "Invalid block data" });
    }

    const resume = await Resume.findOneAndUpdate(
        { _id: resumeId, userId: req.user._id },
        { $set: { "blocks.$[block].data": data } },
        {
            new: true,
            arrayFilters: [{ "block.id": blockId }]
        }
    );

    if (!resume) {
        return res.status(404).json({ message: "Resume or block not found" });
    }

    return res.status(200).json({
        success: true,
        resume
    });
});

exports.updateResumeSettings = BigPromise(async (req, res) => {
    const { title, accentColor, fontFamily } = req.body || {};
    const updates = {};

    if (title !== undefined) {
        if (typeof title !== 'string' || !title.trim()) {
            return res.status(400).json({ message: 'Title is required' });
        }
        updates.title = title.trim();
    }

    if (accentColor !== undefined) {
        if (typeof accentColor !== 'string' || !/^#[\da-fA-F]{6}$/.test(accentColor)) {
            return res.status(400).json({ message: 'Accent color must be a six-digit hex value' });
        }
        updates.accentColor = accentColor;
    }

    if (fontFamily !== undefined) {
        if (typeof fontFamily !== 'string' || !RESUME_FONTS.includes(fontFamily)) {
            return res.status(400).json({ message: 'Please select a supported resume font' });
        }
        updates.fontFamily = fontFamily;
    }

    if (!Object.keys(updates).length) {
        return res.status(400).json({ message: 'No resume settings provided' });
    }

    const resume = await Resume.findOneAndUpdate(
        { _id: req.params.id, userId: req.user._id },
        { $set: updates },
        { new: true, runValidators: true }
    );

    if (!resume) return res.status(404).json({ message: 'Resume not found' });

    return res.status(200).json({ success: true, resume });
});

exports.deleteResume = BigPromise(async (req, res, next) => {
    const resume = await Resume.findOneAndDelete({ _id: req.params.id, userId: req.user._id });

    if (!resume) {
        return res.status(404).json({ message: "Resume not found" });
    }

    return res.status(200).json({
        success: true,
        message: "Resume deleted successfully"
    });
});
