const SAMPLES = {
    "template-1": {
        zones: ["main"],
        blocks: [
            {
                id: "s0", zoneId: "main", order: 0,
                title: "Header", type: "HEADER",
                data: { name: "Alex Johnson", email: "alex@email.com", phone: "+1 234 567 8900", location: "San Francisco, CA", linkedin: "linkedin.com/in/alexj" }
            },
            {
                id: "s1", zoneId: "main", order: 1,
                title: "Summary", type: "SUMMARY",
                data: { summary: "Results-driven software engineer with 4+ years of experience building scalable web applications. Passionate about clean code and great user experiences." }
            },
            {
                id: "s2", zoneId: "main", order: 2,
                title: "Experience", type: "EXPERIENCE",
                data: { company: "Acme Corp", role: "Frontend Engineer", duration: "Jan 2022 – Present", description: "Built React dashboards serving 50k+ users. Reduced load time by 40% through code splitting and lazy loading." }
            },
            {
                id: "s3", zoneId: "main", order: 3,
                title: "Education", type: "EDUCATION",
                data: { institution: "State University", degree: "B.Tech Computer Science", year: "2018 – 2022" }
            },
            {
                id: "s4", zoneId: "main", order: 4,
                title: "Skills", type: "SKILLS",
                data: { skills: "React, Node.js, TypeScript, MongoDB, REST APIs, Git, Docker" }
            },
            {
                id: "s5", zoneId: "main", order: 5,
                title: "Projects", type: "PROJECTS",
                data: { name: "Resume Maker", description: "A full-stack resume builder with live preview, block-based editing, and PDF export.", link: "github.com/user/resume-maker" }
            },
            {
                id: "s6", zoneId: "main", order: 6,
                title: "Achievements", type: "ACHIEVEMENTS",
                data: { title: "Hackathon Winner – HackIndia 2023", description: "Built an AI-powered code review tool in 24 hours. Won 1st place among 200+ teams." }
            },
        ]
    },
    "template-2": {
        zones: ["left", "right"],
        blocks: [
            {
                id: "s0", zoneId: "left", order: 0,
                title: "Header", type: "HEADER",
                data: { name: "Alex Johnson", email: "alex@email.com", phone: "+1 234 567 8900", location: "San Francisco, CA", linkedin: "linkedin.com/in/alexj" }
            },
            {
                id: "s1", zoneId: "right", order: 1,
                title: "Skills", type: "SKILLS",
                data: { skills: "React, Node.js, TypeScript, MongoDB, REST APIs, Git, Docker, AWS" }
            },
            {
                id: "s2", zoneId: "right", order: 2,
                title: "Education", type: "EDUCATION",
                data: { institution: "State University", degree: "B.Tech Computer Science", year: "2018 – 2022" }
            },
            {
                id: "s3", zoneId: "right", order: 3,
                title: "Achievements", type: "ACHIEVEMENTS",
                data: { title: "Hackathon Winner – HackIndia 2023", description: "1st place among 200+ teams." }
            },
            {
                id: "s4", zoneId: "left", order: 1,
                title: "Summary", type: "SUMMARY",
                data: { summary: "Results-driven software engineer with 4+ years of experience building scalable web applications. Passionate about clean code and great user experiences." }
            },
            {
                id: "s5", zoneId: "left", order: 2,
                title: "Experience", type: "EXPERIENCE",
                data: { company: "Acme Corp", role: "Frontend Engineer", duration: "Jan 2022 – Present", description: "Built React dashboards serving 50k+ users. Reduced load time by 40% through code splitting." }
            },
            {
                id: "s6", zoneId: "left", order: 3,
                title: "Projects", type: "PROJECTS",
                data: { name: "Resume Maker", description: "Full-stack resume builder with live preview, block-based editing, and PDF export.", link: "github.com/user/resume-maker" }
            },
        ]
    }
};

const MiniBlock = ({ block }) => {
    const d = block.data || {};
    if (block.type === "HEADER") return (
        <div className="mini-header">
            <div className="mini-header-name">{d.name || "Your Name"}</div>
            <div className="mini-header-contacts">
                {[d.email, d.phone, d.location, d.linkedin].filter(Boolean).join(" · ")}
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
    const sample   = SAMPLES[template.templateId];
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
