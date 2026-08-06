import { useEffect, useState, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../components/NavBar";
import { getResumeById, updateBlock, updateBlocks } from "../services/resumeService";

const BLOCK_FIELDS = {
    HEADER:       ["name", "email", "phone", "location", "linkedin"],
    SUMMARY:      ["summary"],
    SKILLS:       ["skills"],
    EDUCATION:    ["institution", "degree", "year"],
    EXPERIENCE:   ["company", "role", "duration", "description"],
    PROJECTS:     ["name", "description", "link"],
    ACHIEVEMENTS: ["title", "description"],
};

// ── single editable field ─────────────────────────────────────────────────────
const EditableField = ({ value, placeholder, onSave, bold, meta, multiline, extraClass, style }) => {
    const ref = useRef(null);

    useEffect(() => {
        if (ref.current && ref.current.innerText !== (value || ""))
            ref.current.innerText = value || "";
    }, [value]);

    const handleBlur = () => {
        const newVal = ref.current?.innerText || "";
        if (newVal !== (value || "")) onSave(newVal);
    };

    /*const handleKeyDown = (e) => {
        if (e.key === "Enter" && !multiline) { e.preventDefault(); ref.current?.blur(); }
    };*/

    return (
        <span
            ref={ref}
            contentEditable
            suppressContentEditableWarning
            onBlur={handleBlur}

            className={`editable-field ${meta ? "preview-meta" : ""} ${extraClass || ""}`}
            style={{ fontWeight: bold ? 700 : "inherit", display: "block", whiteSpace: "pre-wrap", ...style }}
            data-placeholder={placeholder}
        />
    );
};

// ── editable block on the A4 page ─────────────────────────────────────────────
const BlockEditable = ({ block, isActive, onActivate, onFieldSave }) => {
    const d = block.data || {};

    const save = (field) => (val) => onFieldSave(block.id, field, val);

    return (
        <div
            className={`preview-block ${isActive ? "preview-block--active" : ""}`}
            onClick={onActivate}
        >
            {block.type !== "HEADER" && <h4 className="preview-block-title">{block.title}</h4>}
            <div className="preview-block-content">

                {block.type === "HEADER" && (
                    <div className="header-block">
                        <EditableField value={d.name}     placeholder="Your Full Name"         onSave={save("name")}     extraClass="header-name" />
                        <div className="header-contacts">
                            <EditableField value={d.email}    placeholder="email@example.com"  onSave={save("email")}    meta />
                            <EditableField value={d.phone}    placeholder="+1 234 567 8900"     onSave={save("phone")}    meta />
                            <EditableField value={d.location} placeholder="City, Country"       onSave={save("location")} meta />
                            <EditableField value={d.linkedin} placeholder="linkedin.com/in/you" onSave={save("linkedin")} meta />
                        </div>
                    </div>
                )}

                {block.type === "SUMMARY" && (
                    <EditableField value={d.summary} placeholder="Write a short summary..." onSave={save("summary")} multiline />
                )}

                {block.type === "SKILLS" && (
                    <EditableField value={d.skills} placeholder="e.g. React, Node.js, Python..." onSave={save("skills")} multiline />
                )}

                {block.type === "EDUCATION" && (<>
                    <EditableField value={d.institution} placeholder="Institution name" onSave={save("institution")} bold />
                    <EditableField value={d.degree}      placeholder="Degree / Field of study" onSave={save("degree")} />
                    <EditableField value={d.year}        placeholder="Year range e.g. 2018–2022" onSave={save("year")} meta />
                </>)}

                {block.type === "EXPERIENCE" && (<>
                    <EditableField value={d.company}     placeholder="Company name" onSave={save("company")} bold />
                    <EditableField value={d.role}        placeholder="Job title / Role" onSave={save("role")} />
                    <EditableField value={d.duration}    placeholder="Duration e.g. Jan 2022 – Present" onSave={save("duration")} meta />
                    <EditableField value={d.description} placeholder="Describe your responsibilities..." onSave={save("description")} multiline />
                </>)}

                {block.type === "PROJECTS" && (<>
                    <EditableField value={d.name}        placeholder="Project name" onSave={save("name")} bold />
                    <EditableField value={d.description} placeholder="What did you build?" onSave={save("description")} multiline />
                    <EditableField value={d.link}        placeholder="github.com/your/project" onSave={save("link")} meta />
                </>)}

                {block.type === "ACHIEVEMENTS" && (<>
                    <EditableField value={d.title}       placeholder="Achievement title" onSave={save("title")} bold />
                    <EditableField value={d.description} placeholder="Describe the achievement..." onSave={save("description")} multiline />
                </>)}

            </div>
        </div>
    );
};

// ── main editor ───────────────────────────────────────────────────────────────
const Editor = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [resume,        setResume]        = useState(null);
    const [loading,       setLoading]       = useState(true);
    const [error,         setError]         = useState("");
    const [activeBlockId, setActiveBlockId] = useState(null);
    const [saveMsg,       setSaveMsg]       = useState("");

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

    // called by EditableField on blur — updates one field of one block
    const handleFieldSave = useCallback(async (blockId, field, value) => {
        const block = resume.blocks.find((b) => b.id === blockId);
        if (!block) return;

        const newData = { ...block.data, [field]: value };

        // optimistic update
        setResume((prev) => ({
            ...prev,
            blocks: prev.blocks.map((b) =>
                b.id === blockId ? { ...b, data: newData } : b
            ),
        }));

        try {
            const data = await updateBlock(id, blockId, newData);
            setResume(data.resume);
            setSaveMsg("Saved!");
            setTimeout(() => setSaveMsg(""), 1500);
        } catch {
            setSaveMsg("Save failed.");
        }
    }, [resume, id]);

    const handleDeleteBlock = useCallback(async (blockId) => {
        const updated = resume.blocks.filter((b) => b.id !== blockId);
        setResume((prev) => ({ ...prev, blocks: updated }));
        try {
            await updateBlocks(id, updated);
        } catch {
            setSaveMsg("Delete failed.");
        }
    }, [resume, id]);

    const moveBlock = async (blockId, direction) => {
        const blocks     = [...resume.blocks];
        const zoneId     = blocks.find((b) => b.id === blockId)?.zoneId;
        const zoneBlocks = blocks.filter((b) => b.zoneId === zoneId).sort((a, b) => a.order - b.order);
        const idx        = zoneBlocks.findIndex((b) => b.id === blockId);
        const swapIdx    = direction === "up" ? idx - 1 : idx + 1;
        if (swapIdx < 0 || swapIdx >= zoneBlocks.length) return;

        const tmp = zoneBlocks[idx].order;
        zoneBlocks[idx].order     = zoneBlocks[swapIdx].order;
        zoneBlocks[swapIdx].order = tmp;

        const updated = blocks.map((b) => zoneBlocks.find((z) => z.id === b.id) || b);
        try {
            const data = await updateBlocks(id, updated);
            setResume(data.resume);
        } catch {
            alert("Failed to reorder.");
        }
    };

    const byZone = (zoneId) =>
        (resume?.blocks || []).filter((b) => b.zoneId === zoneId).sort((a, b) => a.order - b.order);

    const zones = resume
        ? [...new Set(resume.blocks.map((b) => b.zoneId))]
            .sort((a, b) => {
                const minOrder = (z) => Math.min(...resume.blocks.filter((bl) => bl.zoneId === z).map((bl) => bl.order));
                return minOrder(a) - minOrder(b);
            })
        : [];
    const isTwoCol = zones.length > 1;

    if (loading) return <><Navbar /><p style={{ padding: 40 }}>Loading...</p></>;
    if (error)   return <><Navbar /><p className="error-message" style={{ padding: 40 }}>{error}</p></>;

    return (
        <>
            <Navbar />
            <div className="editor-layout">

                {/* ── LEFT: block list ── */}
                <div className="editor-sidebar">
                    <button className="back-btn" onClick={() => navigate("/dashboard")}>← Dashboard</button>
                    <h2 className="resume-title">{resume.title || "My Resume"}</h2>
                    {saveMsg && <p className={saveMsg === "Saved!" ? "success-message" : "error-message"} style={{ fontSize: 12 }}>{saveMsg}</p>}


                    {zones.map((zoneId) => (
                        <div key={zoneId} className="zone-section">
                            <h4 className="zone-label">Zone: {zoneId}</h4>
                            {byZone(zoneId).map((block, idx, arr) => (
                                <div
                                    key={block.id}
                                    className={`block-item ${activeBlockId === block.id ? "active" : ""}`}
                                    onClick={() => setActiveBlockId(block.id)}
                                >
                                    <span>{block.title}</span>
                                    <div className="block-arrows">
                                        <button onClick={(e) => { e.stopPropagation(); moveBlock(block.id, "up");   }} disabled={idx === 0}>▲</button>
                                        <button onClick={(e) => { e.stopPropagation(); moveBlock(block.id, "down"); }} disabled={idx === arr.length - 1}>▼</button>
                                        {block.type !== "HEADER" && (
                                            <button onClick={(e) => { e.stopPropagation(); handleDeleteBlock(block.id); }} style={{ color: "#dc2626" }}>✕</button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ))}
                </div>

                {/* ── CENTER: editable A4 page ── */}
                <div className="editor-preview-wrap">
                    <div className="resume-page">
                        <div className={`resume-zones ${isTwoCol ? "resume-zones--two" : ""}`}>
                            {zones.map((zoneId) => (
                                <div key={zoneId} className="resume-zone">
                                    {byZone(zoneId).map((block) => (
                                        <BlockEditable
                                            key={block.id}
                                            block={block}
                                            isActive={activeBlockId === block.id}
                                            onActivate={() => setActiveBlockId(block.id)}
                                            onFieldSave={handleFieldSave}
                                        />
                                    ))}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                

            </div>
        </>
    );
};

export default Editor;
