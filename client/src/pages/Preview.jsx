import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Navbar from "../components/NavBar";
import { RichTextDisplay } from "../components/RichText";
import { SocialLink } from "../components/SocialLinks";
import { richTextToPlainText } from "../components/richTextUtils";
import { DEFAULT_RESUME_FONT, getResumeFontStack } from "../constants/resumeFonts";
import { getResumeById } from "../services/resumeService";

const REPEATABLE_TYPES = new Set(["EDUCATION", "EXPERIENCE", "PROJECTS", "SKILLS", "ACHIEVEMENTS"]);

const getZoneGroups = (blocks, zoneId) => {
    const groups = new Map();
    blocks
        .filter((block) => block.zoneId === zoneId)
        .sort((a, b) => a.order - b.order)
        .forEach((block) => {
            const customGroup = block.type === "CUSTOM" && block.groupId;
            const key = customGroup
                ? `${zoneId}:CUSTOM:${block.groupId}`
                : REPEATABLE_TYPES.has(block.type)
                    ? `${zoneId}:${block.type}`
                    : `${zoneId}:${block.id}`;
            if (!groups.has(key)) {
                groups.set(key, {
                    key,
                    type: block.type,
                    title: block.title,
                    alignment: block.alignment || "left",
                    order: block.order,
                    blocks: [],
                });
            }
            const group = groups.get(key);
            group.blocks.push(block);
            group.order = Math.min(group.order, block.order);
        });

    return [...groups.values()].sort((a, b) => a.order - b.order);
};

const getPlainText = (value) => richTextToPlainText(value).trim();
const getWebUrl = (value) => {
    const url = getPlainText(value);
    if (!url) return "";
    return /^https?:\/\//i.test(url) ? url : `https://${url}`;
};

const TextField = ({ value, className = "" }) => (
    value ? <RichTextDisplay value={value} className={className} /> : null
);

const ContactLink = ({ value, type }) => {
    const text = getPlainText(value);
    if (!text) return null;
    if (type === "linkedin" || type === "github") {
        return <SocialLink platform={type} value={value} className="preview-meta" />;
    }

    const href = type === "email"
        ? `mailto:${text.replace(/^mailto:/i, "")}`
        : type === "phone"
            ? `tel:${text.replace(/^tel:/i, "").replace(/[^\d+]/g, "")}`
            : getWebUrl(text);

    return (
        <a
            className="preview-meta"
            href={href}
        >
            {text}
        </a>
    );
};

const BlockView = ({ block }) => {
    const data = block.data || {};

    if (block.type === "HEADER") {
        return (
            <header className="header-block">
                <TextField value={data.name} className="header-name" />
                <div className="header-contacts">
                    <ContactLink value={data.email} type="email" />
                    <ContactLink value={data.phone} type="phone" />
                    <TextField value={data.location} className="preview-meta" />
                    <ContactLink value={data.linkedin} type="linkedin" />
                    <ContactLink value={data.github} type="github" />
                </div>
            </header>
        );
    }

    const projectUrl = getWebUrl(data.link);

    return (
        <div className="resume-entry">
            {block.type === "SUMMARY" && <TextField value={data.summary} />}
            {block.type === "SKILLS" && <TextField value={data.skills} />}
            {block.type === "EDUCATION" && (
                <div className="resume-entry-copy">
                    <div className="resume-entry-heading">
                        <div className="resume-entry-name">
                            <TextField value={data.institution} className="resume-entry-title" />
                            {data.institution && data.degree && <span className="entry-divider" aria-hidden="true">·</span>}
                            <TextField value={data.degree} />
                        </div>
                        <TextField value={data.year} className="preview-meta resume-entry-date" />
                    </div>
                </div>
            )}
            {block.type === "EXPERIENCE" && (
                <div className="resume-entry-copy">
                    <div className="resume-entry-heading">
                        <div className="resume-entry-name">
                            <TextField value={data.company} className="resume-entry-title" />
                            {data.company && data.role && <span className="entry-divider" aria-hidden="true">·</span>}
                            <TextField value={data.role} />
                        </div>
                        <TextField value={data.duration} className="preview-meta resume-entry-date" />
                    </div>
                    <TextField value={data.description} />
                </div>
            )}
            {block.type === "PROJECTS" && (
                <div className="resume-entry-copy">
                    <div className="resume-entry-heading">
                        <TextField value={data.name} className="resume-entry-title" />
                        {projectUrl && (
                            <a href={projectUrl} target="_blank" rel="noreferrer" className="preview-link resume-entry-link">
                                {getPlainText(data.link)}
                            </a>
                        )}
                        <TextField value={data.date} className="preview-meta resume-entry-date" />
                    </div>
                    <TextField value={data.description} />
                </div>
            )}
            {block.type === "ACHIEVEMENTS" && (
                <div className="resume-entry-copy">
                    <TextField value={data.title} className="resume-entry-title" />
                    <TextField value={data.description} />
                </div>
            )}
            {block.type === "CUSTOM" && (
                <div className="resume-entry-copy">
                    <div className="resume-entry-heading">
                        <div className="resume-entry-name">
                            <TextField value={data.heading} className="resume-entry-title" />
                            {data.heading && data.subtitle && <span className="entry-divider" aria-hidden="true">·</span>}
                            <TextField value={data.subtitle} />
                        </div>
                        <TextField value={data.date} className="preview-meta resume-entry-date" />
                    </div>
                    {projectUrl && (
                        <a href={projectUrl} target="_blank" rel="noreferrer" className="preview-link resume-entry-link">
                            {getPlainText(data.link)}
                        </a>
                    )}
                    <TextField value={data.description || data.content} />
                </div>
            )}
        </div>
    );
};

const ResumeSection = ({ group }) => (
    <section
        className="resume-section"
        style={{ textAlign: group.alignment, "--resume-alignment": group.alignment }}
    >
        {group.type !== "HEADER" && <h3 className="preview-block-title">{group.title}</h3>}
        {group.blocks.map((block) => (
            <BlockView key={block.id} block={block} />
        ))}
    </section>
);

const Preview = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [resume, setResume] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchResume = async () => {
            try {
                const data = await getResumeById(id);
                setResume(data.resume);
            } catch {
                setError("We couldn't load this resume. Please try again.");
            } finally {
                setLoading(false);
            }
        };
        fetchResume();
    }, [id]);

    if (loading) return <><Navbar /><main className="page-loading">Loading your resume...</main></>;
    if (error || !resume) return <><Navbar /><main className="page-error">{error || "Resume not found."}</main></>;

    const zones = [...new Set(resume.blocks.map((block) => block.zoneId))]
        .sort((a, b) => {
            const getOrder = (zoneId) => Math.min(
                ...resume.blocks.filter((block) => block.zoneId === zoneId).map((block) => block.order)
            );
            return getOrder(a) - getOrder(b);
        });

    return (
        <>
            <Navbar />
            <main className="preview-page-wrap">
                <div className="preview-toolbar">
                    <button className="back-btn" onClick={() => navigate(`/editor/${id}`)}>← Back to editor</button>
                    <div className="preview-toolbar-title">
                        <span className="eyebrow">PREVIEW</span>
                        <h1>{resume.title}</h1>
                    </div>
                    <button className="btn btn-primary preview-print-btn" onClick={() => window.print()}>
                        Print / Save PDF
                    </button>
                </div>

                <div
                    className="resume-page"
                    style={{
                        "--resume-accent": resume.accentColor || "#2563eb",
                        fontFamily: getResumeFontStack(resume.fontFamily || DEFAULT_RESUME_FONT),
                    }}
                >
                    <div className={`resume-zones ${zones.length > 1 ? "resume-zones--two" : ""}`}>
                        {zones.map((zoneId) => (
                            <div key={zoneId} className="resume-zone">
                                {getZoneGroups(resume.blocks, zoneId).map((group) => (
                                    <ResumeSection key={group.key} group={group} />
                                ))}
                            </div>
                        ))}
                    </div>
                </div>
            </main>
        </>
    );
};

export default Preview;
