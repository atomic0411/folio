import { useNavigate } from "react-router-dom";
import { RichTextDisplay } from "./RichText";
import { SocialIcon } from "./SocialLinks";
import { DEFAULT_RESUME_FONT, getResumeFontStack } from "../constants/resumeFonts";

const REPEATABLE_TYPES = new Set(["EDUCATION", "EXPERIENCE", "PROJECTS", "SKILLS", "ACHIEVEMENTS"]);

const MiniText = ({ value, className }) => value
    ? <RichTextDisplay value={value} className={className} />
    : null;

const MiniBlock = ({ block, showTitle = true }) => {
    const d = block.data || {};
    if (block.type === "HEADER") return (
        <div className="mini-header" style={{ textAlign: block.alignment || "left" }}>
            <MiniText value={d.name || "Your Name"} className="mini-header-name" />
            <div className="mini-header-contacts" style={{ justifyContent: block.alignment || "left" }}>
                {[d.email, d.phone, d.location].filter(Boolean).map((value, index) => (
                    <MiniText key={`${value}-${index}`} value={value} className="preview-meta" />
                ))}
                {d.linkedin && <span className="mini-social-label"><SocialIcon platform="linkedin" />LinkedIn</span>}
                {d.github && <span className="mini-social-label"><SocialIcon platform="github" />GitHub</span>}
            </div>
        </div>
    );
    return (
        <div className="mini-block" style={{ textAlign: block.alignment || "left" }}>
            {showTitle && <div className="mini-block-title">{block.title}</div>}
            <div className="mini-block-body">
                {block.type === "SUMMARY" && <MiniText value={d.summary} />}
                {block.type === "SKILLS" && <MiniText value={d.skills} />}
                {block.type === "EDUCATION" && (
                    <>
                        <MiniText value={d.institution} />
                        <MiniText value={d.degree} />
                        <MiniText value={d.year} />
                    </>
                )}
                {block.type === "EXPERIENCE" && (
                    <>
                        <MiniText value={d.company} />
                        <MiniText value={d.role} />
                    </>
                )}
                {block.type === "PROJECTS" && <MiniText value={d.name} />}
                {block.type === "ACHIEVEMENTS" && <MiniText value={d.title} />}
                {block.type === "CUSTOM" && (
                    <>
                        <MiniText value={d.heading} />
                        <MiniText value={d.subtitle} />
                        <MiniText value={d.description || d.content} />
                    </>
                )}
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
        <div
            className="resume-card"
            role="link"
            tabIndex={0}
            aria-label={`Open ${resume.title || "Untitled resume"} in the editor`}
            onClick={() => navigate(`/editor/${resume._id}`)}
            onKeyDown={(event) => {
                if (event.target !== event.currentTarget) return;
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    navigate(`/editor/${resume._id}`);
                }
            }}
        >

            {/* scaled page preview */}
            <div className="card-preview-wrap">
                <div
                    className="card-preview-page"
                    style={{
                        "--resume-accent": resume.accentColor || "#2563eb",
                        fontFamily: getResumeFontStack(resume.fontFamily || DEFAULT_RESUME_FONT),
                    }}
                >
                    <div className={`card-preview-zones ${isTwoCol ? "card-preview-zones--two" : ""}`}>
                        {zones.map((zoneId) => (
                            <div key={zoneId} className="card-preview-zone">
                                {byZone(zoneId).map((block, index, blocks) => (
                                    <MiniBlock
                                        key={block.id}
                                        block={block}
                                        showTitle={!blocks.slice(0, index).some((previous) => (
                                            REPEATABLE_TYPES.has(block.type)
                                                ? previous.type === block.type
                                                : block.type === "CUSTOM" && block.groupId
                                                    ? previous.type === "CUSTOM" && previous.groupId === block.groupId
                                                    : false
                                        ))}
                                    />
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
                <button className="preview-btn" onClick={(event) => { event.stopPropagation(); navigate(`/preview/${resume._id}`); }}>Preview</button>
                <button className="edit-btn"    onClick={(event) => { event.stopPropagation(); navigate(`/editor/${resume._id}`); }}>Edit</button>
                <button className="delete-btn"  onClick={(event) => { event.stopPropagation(); onDelete(resume._id); }}>Delete</button>
            </div>

        </div>
    );
};

export default ResumeCard;
