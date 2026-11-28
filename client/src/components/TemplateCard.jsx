import { SocialIcon } from "./SocialLinks";

const SAMPLES = {
    "template-1": {
        zones: ["main"],
        blocks: [
            {
                id: "s0", zoneId: "main", order: 0,
                title: "Header", type: "HEADER",
                data: { name: "Your Name", email: "name@email.com", phone: "Phone number", location: "City, Country", linkedin: "linkedin.com/in/yourname", github: "github.com/yourname" }
            },
            {
                id: "s1", zoneId: "main", order: 1,
                title: "Summary", type: "SUMMARY",
                data: { summary: "Add a brief professional summary highlighting your experience, strengths, and career goals." }
            },
            {
                id: "s2", zoneId: "main", order: 2,
                title: "Experience", type: "EXPERIENCE",
                data: { company: "Company name", role: "Job title", duration: "Month YYYY – Present", description: "Describe your contributions and measurable impact in a few concise lines." }
            },
            {
                id: "s3", zoneId: "main", order: 3,
                title: "Education", type: "EDUCATION",
                data: { institution: "School or university", degree: "Degree or field of study", year: "Year – Year" }
            },
            {
                id: "s4", zoneId: "main", order: 4,
                title: "Skills", type: "SKILLS",
                data: { skills: "Add relevant skills separated by commas" }
            },
            {
                id: "s5", zoneId: "main", order: 5,
                title: "Projects", type: "PROJECTS",
                data: { name: "Project name", description: "Summarize what you built and the tools you used.", link: "project-link.com" }
            },
            {
                id: "s6", zoneId: "main", order: 6,
                title: "Achievements", type: "ACHIEVEMENTS",
                data: { title: "Award or achievement title", description: "Add a short description, date, or result." }
            },
        ]
    },
    "template-2": {
        zones: ["left", "right"],
        blocks: [
            {
                id: "s0", zoneId: "left", order: 0,
                title: "Header", type: "HEADER",
                data: { name: "Your Name", email: "name@email.com", phone: "Phone number", location: "City, Country", linkedin: "linkedin.com/in/yourname", github: "github.com/yourname" }
            },
            {
                id: "s1", zoneId: "right", order: 1,
                title: "Skills", type: "SKILLS",
                data: { skills: "Add relevant skills separated by commas" }
            },
            {
                id: "s2", zoneId: "right", order: 2,
                title: "Education", type: "EDUCATION",
                data: { institution: "School or university", degree: "Degree or field of study", year: "Year – Year" }
            },
            {
                id: "s3", zoneId: "right", order: 3,
                title: "Achievements", type: "ACHIEVEMENTS",
                data: { title: "Award or achievement title", description: "Add a short description, date, or result." }
            },
            {
                id: "s4", zoneId: "left", order: 1,
                title: "Summary", type: "SUMMARY",
                data: { summary: "Add a brief professional summary highlighting your experience, strengths, and career goals." }
            },
            {
                id: "s5", zoneId: "left", order: 2,
                title: "Experience", type: "EXPERIENCE",
                data: { company: "Company name", role: "Job title", duration: "Month YYYY – Present", description: "Describe your contributions and measurable impact in a few concise lines." }
            },
            {
                id: "s6", zoneId: "left", order: 3,
                title: "Projects", type: "PROJECTS",
                data: { name: "Project name", description: "Summarize what you built and the tools you used.", link: "project-link.com" }
            },
        ]
    }
};

const SAMPLE_DATA = {
    HEADER: {
        name: "Your Name",
        email: "name@email.com",
        phone: "Phone number",
        location: "City, Country",
        linkedin: "linkedin.com/in/yourname",
        github: "github.com/yourname",
    },
    SUMMARY: {
        summary: "Add a brief professional summary highlighting your experience and career goals.",
    },
    EXPERIENCE: {
        company: "Company name",
        role: "Job title",
        duration: "Month YYYY – Present",
        description: "Describe your contributions and measurable impact.",
    },
    EDUCATION: {
        institution: "School or university",
        degree: "Degree or field of study",
        year: "Year – Year",
    },
    SKILLS: {
        skills: "Add relevant skills separated by commas",
    },
    PROJECTS: {
        name: "Project name",
        description: "Summarize what you built and the tools you used.",
    },
    ACHIEVEMENTS: {
        title: "Award or achievement title",
        description: "Add a short description, date, or result.",
    },
};

const createTemplateSample = (template) => {
    const blocks = template.defaultBlocks || [];
    const zones = template.layout?.zones?.map((zone) => zone.id)
        || [...new Set(blocks.map((block) => block.zoneId))];

    return {
        zones,
        blocks: blocks.map((block) => ({
            ...block,
            data: SAMPLE_DATA[block.type] || {},
        })),
    };
};

const MiniBlock = ({ block }) => {
    const d = block.data || {};
    if (block.type === "HEADER") return (
        <div className="mini-header">
            <div className="mini-header-name">{d.name || "Your Name"}</div>
            <div className="mini-header-contacts">
                {[d.email, d.phone, d.location].filter(Boolean).map((value, index) => (
                    <span key={`${value}-${index}`}>{value}</span>
                ))}
                {d.linkedin && <span className="mini-social-label"><SocialIcon platform="linkedin" />LinkedIn</span>}
                {d.github && <span className="mini-social-label"><SocialIcon platform="github" />GitHub</span>}
            </div>
        </div>
    );
    return (
        <div className="mini-block">
            <div className="mini-block-title">{block.title}</div>
            <div className="mini-block-body">
                {block.type === "SUMMARY"      && d.summary}
                {block.type === "SKILLS"       && d.skills}
                {block.type === "EDUCATION"    && `${d.institution}  ${d.degree}  ${d.year}`}
                {block.type === "EXPERIENCE"   && `${d.company} — ${d.role}\n${d.duration}\n${d.description}`}
                {block.type === "PROJECTS"     && `${d.name}\n${d.description}`}
                {block.type === "ACHIEVEMENTS" && `${d.title}\n${d.description}`}
            </div>
        </div>
    );
};

const TemplateCard = ({ template, onUse }) => {
    const sample   = SAMPLES[template.templateId] || createTemplateSample(template);
    const isTwoCol = sample?.zones.length > 1;

    const byZone = (zoneId) =>
        (sample?.blocks || [])
            .filter((b) => b.zoneId === zoneId)
            .sort((a, b) => a.order - b.order);

    return (
        <div className="template-card">

            {/* scaled A4 preview */}
            <div className="card-preview-wrap">
                <div className="card-preview-page">
                    {sample && (
                        <div className={`card-preview-zones ${isTwoCol ? "card-preview-zones--two" : ""}`}>
                            {sample.zones.map((zoneId) => (
                                <div key={zoneId} className="card-preview-zone">
                                    {byZone(zoneId).map((block) => (
                                        <MiniBlock key={block.id} block={block} />
                                    ))}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* label + button */}
            <div className="template-card-footer">
                <div>
                    <p className="template-card-name">{template.name}</p>
                    <p className="template-card-meta">{template.layout.columnCount} column · {template.theme.fontFamily}</p>
                </div>
                <button className="use-btn" onClick={() => onUse(template.templateId)}>
                    Use Template
                </button>
            </div>

        </div>
    );
};

export default TemplateCard;
