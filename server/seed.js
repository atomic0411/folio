require('dotenv').config();
const mongoose = require('mongoose');
const crypto = require('crypto');
const Template = require('./models/templates');

const uid = () => crypto.randomBytes(6).toString('hex');
const makeBlock = (type, title, zoneId, order, alignment = 'left') => ({
    id: uid(),
    type,
    title,
    zoneId,
    order,
    alignment,
    data: {}
});

const makeTemplates = () => [
    {
        templateId: 'template-1',
        name: 'Classic Single Column',
        layout: {
            columnCount: 1,
            zones: [{ id: 'main', widthPercentage: 100 }]
        },
        theme: { fontFamily: 'Arial', hasVerticalDivider: false },
        defaultBlocks: [
            { id: uid(), type: 'HEADER',       title: 'Header',       zoneId: 'main', order: 0, alignment: 'center', data: {} },
            { id: uid(), type: 'SUMMARY',      title: 'Summary',      zoneId: 'main', order: 1, data: {} },
            { id: uid(), type: 'EXPERIENCE',   title: 'Experience',   zoneId: 'main', order: 2, data: {} },
            { id: uid(), type: 'EDUCATION',    title: 'Education',    zoneId: 'main', order: 3, data: {} },
            { id: uid(), type: 'SKILLS',       title: 'Skills',       zoneId: 'main', order: 4, data: {} },
            { id: uid(), type: 'PROJECTS',     title: 'Projects',     zoneId: 'main', order: 5, data: {} },
            { id: uid(), type: 'ACHIEVEMENTS', title: 'Achievements', zoneId: 'main', order: 6, data: {} },
        ]
    },
    {
        templateId: 'template-2',
        name: 'Modern Two Column',
        layout: {
            columnCount: 2,
            zones: [
                { id: 'left', widthPercentage: 35 },
                { id: 'right', widthPercentage: 65 }
            ]
        },
        theme: { fontFamily: 'Helvetica', hasVerticalDivider: true },
        defaultBlocks: [
            { id: uid(), type: 'HEADER',       title: 'Header',       zoneId: 'left', order: 0, alignment: 'center', data: {} },
            { id: uid(), type: 'SUMMARY',      title: 'Summary',      zoneId: 'left', order: 1, data: {} },
            { id: uid(), type: 'EXPERIENCE',   title: 'Experience',   zoneId: 'left', order: 2, data: {} },
            { id: uid(), type: 'PROJECTS',     title: 'Projects',     zoneId: 'left', order: 3, data: {} },
            { id: uid(), type: 'SKILLS',       title: 'Skills',       zoneId: 'right',  order: 1, data: {} },
            { id: uid(), type: 'EDUCATION',    title: 'Education',    zoneId: 'right',  order: 2, data: {} },
            { id: uid(), type: 'ACHIEVEMENTS', title: 'Achievements', zoneId: 'right',  order: 3, data: {} },
        ]
    },
    {
        templateId: 'template-3',
        name: 'Executive Serif',
        layout: {
            columnCount: 1,
            zones: [{ id: 'main', widthPercentage: 100 }]
        },
        theme: { fontFamily: 'Georgia', hasVerticalDivider: false },
        defaultBlocks: [
            makeBlock('HEADER', 'Header', 'main', 0, 'center'),
            makeBlock('SUMMARY', 'Summary', 'main', 1),
            makeBlock('EXPERIENCE', 'Experience', 'main', 2),
            makeBlock('ACHIEVEMENTS', 'Achievements', 'main', 3),
            makeBlock('EDUCATION', 'Education', 'main', 4),
            makeBlock('SKILLS', 'Skills', 'main', 5),
            makeBlock('PROJECTS', 'Projects', 'main', 6),
        ]
    },
    {
        templateId: 'template-4',
        name: 'Academic CV',
        layout: {
            columnCount: 2,
            zones: [
                { id: 'left', widthPercentage: 34 },
                { id: 'right', widthPercentage: 66 }
            ]
        },
        theme: { fontFamily: 'Garamond', hasVerticalDivider: true },
        defaultBlocks: [
            makeBlock('HEADER', 'Header', 'left', 0, 'left'),
            makeBlock('EDUCATION', 'Education', 'left', 1),
            makeBlock('SKILLS', 'Skills', 'left', 2),
            makeBlock('ACHIEVEMENTS', 'Achievements', 'left', 3),
            makeBlock('SUMMARY', 'Summary', 'right', 0),
            makeBlock('EXPERIENCE', 'Experience', 'right', 1),
            makeBlock('PROJECTS', 'Projects', 'right', 2),
        ]
    },
    {
        templateId: 'template-5',
        name: 'Technical Focus',
        layout: {
            columnCount: 2,
            zones: [
                { id: 'left', widthPercentage: 32 },
                { id: 'right', widthPercentage: 68 }
            ]
        },
        theme: { fontFamily: 'Calibri', hasVerticalDivider: true },
        defaultBlocks: [
            makeBlock('HEADER', 'Header', 'left', 0, 'left'),
            makeBlock('SKILLS', 'Skills', 'left', 1),
            makeBlock('PROJECTS', 'Projects', 'left', 2),
            makeBlock('SUMMARY', 'Summary', 'right', 0),
            makeBlock('EXPERIENCE', 'Experience', 'right', 1),
            makeBlock('EDUCATION', 'Education', 'right', 2),
            makeBlock('ACHIEVEMENTS', 'Achievements', 'right', 3),
        ]
    },
    {
        templateId: 'template-6',
        name: 'Professional Compact',
        layout: {
            columnCount: 1,
            zones: [{ id: 'main', widthPercentage: 100 }]
        },
        theme: { fontFamily: 'Verdana', hasVerticalDivider: false },
        defaultBlocks: [
            makeBlock('HEADER', 'Header', 'main', 0, 'left'),
            makeBlock('SKILLS', 'Skills', 'main', 1),
            makeBlock('EXPERIENCE', 'Experience', 'main', 2),
            makeBlock('PROJECTS', 'Projects', 'main', 3),
            makeBlock('EDUCATION', 'Education', 'main', 4),
            makeBlock('SUMMARY', 'Summary', 'main', 5),
            makeBlock('ACHIEVEMENTS', 'Achievements', 'main', 6),
        ]
    }
];

const seed = async () => {
    if (!process.env.DB_URL) {
        throw new Error('DB_URL is required to seed templates');
    }

    await mongoose.connect(process.env.DB_URL);
    await Template.bulkWrite(makeTemplates().map((template) => ({
        updateOne: {
            filter: { templateId: template.templateId },
            update: { $set: template },
            upsert: true
        }
    })));
    console.log('Templates seeded successfully');
    await mongoose.disconnect();
};

seed().catch((err) => {
    console.error(`Seeding failed: ${err.message}`);
    mongoose.disconnect().finally(() => {
        process.exitCode = 1;
    });
});
