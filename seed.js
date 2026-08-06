require('dotenv').config();
const mongoose = require('mongoose');
const crypto = require('crypto');
const Template = require('./models/templates');

const uid = () => crypto.randomBytes(6).toString('hex');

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
            { id: uid(), type: 'HEADER',       title: 'Header',       zoneId: 'main', order: 0, data: {} },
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
            { id: uid(), type: 'HEADER',       title: 'Header',       zoneId: 'left', order: 0, data: {} },
            { id: uid(), type: 'SUMMARY',      title: 'Summary',      zoneId: 'left', order: 1, data: {} },
            { id: uid(), type: 'EXPERIENCE',   title: 'Experience',   zoneId: 'left', order: 2, data: {} },
            { id: uid(), type: 'PROJECTS',     title: 'Projects',     zoneId: 'left', order: 3, data: {} },
            { id: uid(), type: 'SKILLS',       title: 'Skills',       zoneId: 'right',  order: 1, data: {} },
            { id: uid(), type: 'EDUCATION',    title: 'Education',    zoneId: 'right',  order: 2, data: {} },
            { id: uid(), type: 'ACHIEVEMENTS', title: 'Achievements', zoneId: 'right',  order: 3, data: {} },
        ]
    }
];

const seed = async () => {
    await mongoose.connect(process.env.DB_URL);
    await Template.deleteMany();
    await Template.insertMany(makeTemplates());
    console.log('Templates seeded successfully');
    process.exit(0);
};

seed().catch((err) => {
    console.log(`Seeding failed: ${err.message}`);
    process.exit(1);
});
