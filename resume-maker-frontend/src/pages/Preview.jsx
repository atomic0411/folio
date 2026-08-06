import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../components/NavBar";
import { getResumeById } from "../services/resumeService";

const BlockView = ({ block }) => {
    const d = block.data || {};
    const isEmpty = Object.values(d).every((v) => !v);
    if (isEmpty) return null;

    if (block.type === "HEADER") return (
        <div className="header-block" style={{ marginBottom: 8 }}>
            {d.name && <div className="header-name" style={{ fontSize: 26, fontWeight: 700, color: "#1e3a8a", marginBottom: 6 }}>{d.name}</div>}
            <div className="header-contacts">
                {[d.email, d.phone, d.location, d.linkedin].filter(Boolean).map((v, i) => (
                    <span key={i} className="preview-meta">{v}</span>
                ))}
            </div>
        </div>
    );

    return (
        <div className="preview-block">
            <h4 className="preview-block-title">{block.title}</h4>
            <div className="preview-block-content">
                {block.type === "SUMMARY"      && <span style={{display:"block",whiteSpace:"pre-wrap"}}>{d.summary}</span>}
                {block.type === "SKILLS"       && <span style={{display:"block",whiteSpace:"pre-wrap"}}>{d.skills}</span>}
                {block.type === "EDUCATION"    && (
                    <>
                        {d.institution && <span style={{display:"block",fontWeight:700}}>{d.institution}</span>}
                        {d.degree      && <span style={{display:"block"}}>{d.degree}</span>}
                        {d.year        && <span style={{display:"block"}} className="preview-meta">{d.year}</span>}
                    </>
                )}
                {block.type === "EXPERIENCE"   && (
                    <>
                        {d.company     && <span style={{display:"block",fontWeight:700}}>{d.company}{d.role ? ` — ${d.role}` : ""}</span>}
                        {d.duration    && <span style={{display:"block"}} className="preview-meta">{d.duration}</span>}
                        {d.description && <span style={{display:"block",whiteSpace:"pre-wrap"}}>{d.description}</span>}
                    </>
                )}
                {block.type === "PROJECTS"     && (
                    <>
                        {d.name        && <span style={{display:"block",fontWeight:700}}>{d.name}</span>}
                        {d.description && <span style={{display:"block",whiteSpace:"pre-wrap"}}>{d.description}</span>}
                        {d.link        && <a href={d.link} target="_blank" rel="noreferrer" className="preview-link">{d.link}</a>}
                    </>
                )}
                {block.type === "ACHIEVEMENTS" && (
                    <>
                        {d.title       && <span style={{display:"block",fontWeight:700}}>{d.title}</span>}
                        {d.description && <span style={{display:"block",whiteSpace:"pre-wrap"}}>{d.description}</span>}
                    </>
                )}
            </div>
        </div>
    );
};

const Preview = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [resume,  setResume]  = useState(null);
    const [loading, setLoading] = useState(true);
    const [error,   setError]   = useState("");

    useEffect(() => {
        const fetch_ = async () => {
            try {
                const data = await getResumeById(id);
                setResume(data.resume);
            } catch {
                setError("Failed to load resume.");
            } finally {
                setLoading(false);
            }
        };
        fetch_();
    }, [id]);

    if (loading) return <><Navbar /><p style={{ padding: 40 }}>Loading...</p></>;
    if (error)   return <><Navbar /><p className="error-message" style={{ padding: 40 }}>{error}</p></>;

    const zones = [...new Set(resume.blocks.map((b) => b.zoneId))]
        .sort((a, b) => {
            const minOrder = (z) => Math.min(...resume.blocks.filter((bl) => bl.zoneId === z).map((bl) => bl.order));
            return minOrder(a) - minOrder(b);
        });
    const isTwoCol = zones.length > 1;
    const byZone   = (zoneId) =>
        resume.blocks.filter((b) => b.zoneId === zoneId).sort((a, b) => a.order - b.order);

    return (
        <>
            <Navbar />
            <div className="preview-page-wrap">
                <div className="preview-toolbar">
                    <button className="back-btn" onClick={() => navigate(`/editor/${id}`)}>← Back to Editor</button>
                    <h2 className="preview-doc-title">{resume.title}</h2>
                    <button className="btn preview-print-btn" onClick={() => window.print()}>Print / Save PDF</button>
                </div>

                <div className="resume-page">
                    <div className={`resume-zones ${isTwoCol ? "resume-zones--two" : ""}`}>
                        {zones.map((zoneId) => (
                            <div key={zoneId} className="resume-zone">
                                {byZone(zoneId).map((block) => (
                                    <BlockView key={block.id} block={block} />
                                ))}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </>
    );
};

export default Preview;
