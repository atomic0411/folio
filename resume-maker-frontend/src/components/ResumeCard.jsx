import { useNavigate } from "react-router-dom";

const BLOCK_FIELDS = {
    SUMMARY:      ["summary"],
    SKILLS:       ["skills"],
    EDUCATION:    ["institution", "degree", "year"],
    EXPERIENCE:   ["company", "role", "duration", "description"],
    PROJECTS:     ["name", "description", "link"],
    ACHIEVEMENTS: ["title", "description"],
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
                {block.type === "SUMMARY"      && <span>{d.summary}</span>}
                {block.type === "SKILLS"       && <span>{d.skills}</span>}
                {block.type === "EDUCATION"    && <span>{d.institution} {d.degree} {d.year}</span>}
                {block.type === "EXPERIENCE"   && <span>{d.company} — {d.role}</span>}
                {block.type === "PROJECTS"     && <span>{d.name}</span>}
                {block.type === "ACHIEVEMENTS" && <span>{d.title}</span>}
            </div>
        </div>
    );
};

const ResumeCard = ({ resume, onDelete }) => {
    const navigate = useNavigate();

    const zones = resume.blocks
        ? [...new Set(resume.blocks.map((b) => b.zoneId))]
        : [];
    const isTwoCol = zones.length > 1;

    const byZone = (zoneId) =>
        (resume.blocks || [])
            .filter((b) => b.zoneId === zoneId)
            .sort((a, b) => a.order - b.order);

    const lastUpdated = resume.updatedAt
        ? new Date(resume.updatedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
        : null;

    return (
        <div className="resume-card">

            {/* scaled page preview */}
            <div className="card-preview-wrap">
                <div className="card-preview-page">
                    <div className={`card-preview-zones ${isTwoCol ? "card-preview-zones--two" : ""}`}>
                        {zones.map((zoneId) => (
                            <div key={zoneId} className="card-preview-zone">
                                {byZone(zoneId).map((block) => (
                                    <MiniBlock key={block.id} block={block} />
                                ))}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* card info */}
            <div className="card-info">
                <h2 className="card-title">{resume.title || "Untitled Resume"}</h2>
                {resume.templateName && (
                    <span className="card-template">{resume.templateName}</span>
                )}
                {lastUpdated && (
                    <span className="card-date">Updated {lastUpdated}</span>
                )}
            </div>

            {/* buttons */}
            <div className="card-buttons">
                <button className="preview-btn" onClick={() => navigate(`/preview/${resume._id}`)}>Preview</button>
                <button className="edit-btn"    onClick={() => navigate(`/editor/${resume._id}`)}>Edit</button>
                <button className="delete-btn"  onClick={() => onDelete(resume._id)}>Delete</button>
            </div>

        </div>
    );
};

export default ResumeCard;
