import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Navbar from "../components/NavBar";
import { sanitizeRichText, richTextToPlainText } from "../components/richTextUtils";
import { SocialIcon, SocialLink } from "../components/SocialLinks";
import { DEFAULT_RESUME_FONT, getResumeFontStack, RESUME_FONTS } from "../constants/resumeFonts";
import {
    getResumeById,
    updateBlock,
    updateBlocks,
    updateResumeSettings,
} from "../services/resumeService";
import { formatResumeText } from "../services/aiService";

const DEFAULT_ACCENT = "#2563eb";
const REPEATABLE_TYPES = new Set(["EDUCATION", "EXPERIENCE", "PROJECTS", "SKILLS", "ACHIEVEMENTS"]);

const getEntryKind = (type) => ({
    EDUCATION: "education",
    EXPERIENCE: "experience",
    PROJECTS: "project",
    SKILLS: "skill set",
    ACHIEVEMENTS: "achievement",
    CUSTOM: "item",
})[type] || "entry";

const getEntryNameField = (type) => ({
    EDUCATION: "institution",
    EXPERIENCE: "company",
    PROJECTS: "name",
    SKILLS: "skills",
    ACHIEVEMENTS: "title",
    CUSTOM: "heading",
})[type];

const getZoneGroups = (blocks, zoneId) => {
    const groups = new Map();
    blocks
        .filter((block) => block.zoneId === zoneId)
        .sort((a, b) => a.order - b.order)
        .forEach((block) => {
            const isCustom = block.type === "CUSTOM";
            const customGroup = isCustom && block.groupId;
            const repeatable = REPEATABLE_TYPES.has(block.type) || isCustom;
            const key = customGroup
                ? `${zoneId}:CUSTOM:${block.groupId}`
                : isCustom
                    ? `${zoneId}:CUSTOM:${block.id}`
                : REPEATABLE_TYPES.has(block.type)
                    ? `${zoneId}:${block.type}`
                    : `${zoneId}:${block.id}`;
            if (!groups.has(key)) {
                groups.set(key, {
                    key,
                    type: block.type,
                    title: block.title,
                    groupId: block.groupId,
                    zoneId,
                    repeatable,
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

const EditableField = ({ value, placeholder, onSave, meta, className = "", aiSection }) => {
    const fieldRef = useRef(null);
    const [hasText, setHasText] = useState(() => Boolean(richTextToPlainText(value).trim()));
    const [formatting, setFormatting] = useState(false);
    const [formatError, setFormatError] = useState("");
    const [formatStatus, setFormatStatus] = useState("");

    const ref = useCallback((element) => {
        if (element && element.innerHTML !== sanitizeRichText(value)) {
            element.innerHTML = sanitizeRichText(value);
        }
        fieldRef.current = element;
    }, [value]);

    const handleBlur = (event) => {
        if (event.relatedTarget?.closest?.(".inline-format-toolbar")) return;
        const nextValue = sanitizeRichText(event.currentTarget.innerHTML);
        setHasText(Boolean(event.currentTarget.innerText.trim()));
        if (nextValue !== sanitizeRichText(value)) onSave(nextValue);
    };

    const handleInput = (event) => {
        setHasText(Boolean(event.currentTarget.innerText.trim()));
        setFormatError("");
        setFormatStatus("");
    };

    const handleAiFormat = async () => {
        const originalText = fieldRef.current?.innerText.trim();
        if (!aiSection || !originalText || formatting) return;

        setFormatting(true);
        setFormatError("");
        setFormatStatus("");
        try {
            const result = await formatResumeText(aiSection, originalText);
            if (fieldRef.current?.innerText.trim() !== originalText) {
                setFormatError("This text changed while it was being polished. Please try again.");
                return;
            }

            if (typeof result.text !== "string" || !result.text.trim()) {
                setFormatError("The AI returned empty text. Please try again.");
                return;
            }

            const polishedText = sanitizeRichText(result.text.trim());
            const saved = await onSave(polishedText);
            if (!saved) {
                setFormatError("The polished text couldn't be saved. Please try again.");
                return;
            }

            setHasText(true);
            setFormatStatus("Polished and saved.");
        } catch (error) {
            setFormatError(error.response?.data?.message || "Couldn't polish this text. Please try again.");
        } finally {
            setFormatting(false);
        }
    };

    const field = (
        <div
            ref={ref}
            contentEditable
            suppressContentEditableWarning
            onBlur={handleBlur}
            onInput={handleInput}
            onClick={(event) => {
                if (event.target.closest("a")) event.preventDefault();
            }}
            className={`editable-field ${meta ? "preview-meta" : ""} ${className}`}
            data-placeholder={placeholder}
            role="textbox"
            aria-label={placeholder}
        />
    );

    if (!aiSection) return field;

    return (
        <div className="editable-field-ai-container">
            {field}
            {hasText && (
                <button
                    className="ai-format-button"
                    type="button"
                    aria-label={`Polish ${aiSection} text with AI`}
                    title={`Send this ${aiSection} text to Groq for polishing`}
                    disabled={formatting}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={handleAiFormat}
                >
                    {formatting ? "Polishing..." : "✦ Polish with AI"}
                </button>
            )}
            {formatError && <p className="ai-format-message ai-format-error" role="alert">{formatError}</p>}
            {formatStatus && <p className="ai-format-message" role="status">{formatStatus}</p>}
        </div>
    );
};

const SocialUrlField = ({ value, platform, onSave }) => {
    const label = platform === "linkedin" ? "LinkedIn" : "GitHub";
    const currentUrl = richTextToPlainText(value).trim();
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState("");

    const finishEditing = () => {
        const nextUrl = draft.trim();
        setEditing(false);
        if (nextUrl !== currentUrl) onSave(nextUrl);
    };

    if (editing) {
        return (
            <input
                className="header-social-input"
                type="url"
                aria-label={`${label} profile URL`}
                placeholder={`${label} URL`}
                value={draft}
                autoFocus
                onChange={(event) => setDraft(event.target.value)}
                onBlur={finishEditing}
                onKeyDown={(event) => {
                    if (event.key === "Enter") {
                        event.preventDefault();
                        event.currentTarget.blur();
                    }
                }}
            />
        );
    }

    return (
        <span className="header-social-field">
            {currentUrl
                ? <SocialLink platform={platform} value={currentUrl} />
                : (
                    <span className="header-social-placeholder">
                        <SocialIcon platform={platform} />
                        <span>{label}</span>
                    </span>
                )}
            <button
                className="header-social-edit"
                type="button"
                aria-label={`${currentUrl ? "Edit" : "Add"} ${label} URL`}
                title={`${currentUrl ? "Edit" : "Add"} ${label} URL`}
                onClick={() => {
                    setDraft(currentUrl);
                    setEditing(true);
                }}
            >✎</button>
        </span>
    );
};

const BlockEditable = ({ block, onActivate, onFieldSave }) => {
    const data = block.data || {};
    const save = (field) => (value) => onFieldSave(block.id, field, value);

    return (
        <div
            id={`resume-entry-${block.id}`}
            className="resume-entry"
            onClick={() => onActivate(block.id)}
        >
            {block.type === "HEADER" && (
                <header className="header-block">
                    <EditableField value={data.name} placeholder="Your full name" onSave={save("name")} className="header-name" />
                    <div className="header-contacts">
                        <EditableField value={data.email} placeholder="Email address" onSave={save("email")} meta />
                        <EditableField value={data.phone} placeholder="Phone number" onSave={save("phone")} meta />
                        <EditableField value={data.location} placeholder="City, Country" onSave={save("location")} meta />
                        <SocialUrlField value={data.linkedin} platform="linkedin" onSave={save("linkedin")} />
                        <SocialUrlField value={data.github} platform="github" onSave={save("github")} />
                    </div>
                </header>
            )}
            {block.type === "SUMMARY" && (
                <EditableField value={data.summary} placeholder="Write a short professional summary..." onSave={save("summary")} aiSection={block.title || "Summary"} />
            )}
            {block.type === "SKILLS" && (
                <EditableField value={data.skills} placeholder="Add your skills, separated by commas..." onSave={save("skills")} aiSection={block.title || "Skills"} />
            )}
            {block.type === "EDUCATION" && (
                <div className="resume-entry-copy">
                    <div className="resume-entry-heading">
                        <div className="resume-entry-name">
                            <EditableField value={data.institution} placeholder="Institution name" onSave={save("institution")} className="resume-entry-title" />
                            {data.institution && data.degree && <span className="entry-divider" aria-hidden="true">·</span>}
                            <EditableField value={data.degree} placeholder="Degree or field of study" onSave={save("degree")} />
                        </div>
                        <EditableField value={data.year} placeholder="Years attended" onSave={save("year")} meta className="resume-entry-date" />
                    </div>
                </div>
            )}
            {block.type === "EXPERIENCE" && (
                <div className="resume-entry-copy">
                    <div className="resume-entry-heading">
                        <div className="resume-entry-name">
                            <EditableField value={data.company} placeholder="Company name" onSave={save("company")} className="resume-entry-title" />
                            <span className="entry-divider" aria-hidden="true">·</span>
                            <EditableField value={data.role} placeholder="Role or job title" onSave={save("role")} />
                        </div>
                        <EditableField value={data.duration} placeholder="Dates" onSave={save("duration")} meta className="resume-entry-date" />
                    </div>
                    <EditableField value={data.description} placeholder="Describe your impact and responsibilities..." onSave={save("description")} aiSection={block.title || "Experience"} />
                </div>
            )}
            {block.type === "PROJECTS" && (
                <div className="resume-entry-copy">
                    <div className="resume-entry-heading">
                        <EditableField value={data.name} placeholder="Project name" onSave={save("name")} className="resume-entry-title" />
                        <EditableField value={data.link} placeholder="Project link" onSave={save("link")} meta className="resume-entry-link" />
                        <EditableField value={data.date} placeholder="Date" onSave={save("date")} meta className="resume-entry-date" />
                    </div>
                    <EditableField value={data.description} placeholder="What did you build?" onSave={save("description")} aiSection={block.title || "Projects"} />
                </div>
            )}
            {block.type === "ACHIEVEMENTS" && (
                <div className="resume-entry-copy">
                    <EditableField value={data.title} placeholder="Achievement title" onSave={save("title")} className="resume-entry-title" />
                    <EditableField value={data.description} placeholder="Add a short description..." onSave={save("description")} aiSection={block.title || "Achievements"} />
                </div>
            )}
            {block.type === "CUSTOM" && (
                <div className="resume-entry-copy">
                    <div className="resume-entry-heading">
                        <div className="resume-entry-name">
                            <EditableField value={data.heading} placeholder="Title or item" onSave={save("heading")} className="resume-entry-title" />
                            {data.heading && data.subtitle && <span className="entry-divider" aria-hidden="true">·</span>}
                            <EditableField value={data.subtitle} placeholder="Organization or detail" onSave={save("subtitle")} />
                        </div>
                        <EditableField value={data.date} placeholder="Date" onSave={save("date")} meta className="resume-entry-date" />
                    </div>
                    <EditableField value={data.link} placeholder="Link (optional)" onSave={save("link")} meta className="resume-entry-link" />
                    <EditableField value={data.description || data.content} placeholder="Description or additional details..." onSave={save(data.content && !data.description ? "content" : "description")} aiSection={block.title || "Custom section"} />
                </div>
            )}
        </div>
    );
};

const normalizeLink = (value) => (
    /^(https?:\/\/|mailto:|tel:)/i.test(value) ? value : `https://${value}`
);

const Editor = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [resume, setResume] = useState(null);
    const [resumeTitle, setResumeTitle] = useState("");
    const [accentColor, setAccentColor] = useState(DEFAULT_ACCENT);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [activeBlockId, setActiveBlockId] = useState(null);
    const [saveMsg, setSaveMsg] = useState("");
    const [resumeFontFamily, setResumeFontFamily] = useState(DEFAULT_RESUME_FONT);
    const [fontSaving, setFontSaving] = useState(false);
    const [draggedGroupKey, setDraggedGroupKey] = useState("");
    const [dropTargetKey, setDropTargetKey] = useState("");
    const [selectionPosition, setSelectionPosition] = useState(null);
    const [fontColor, setFontColor] = useState("#303747");
    const [textFontFamily, setTextFontFamily] = useState("");
    const [linkOpen, setLinkOpen] = useState(false);
    const [linkUrl, setLinkUrl] = useState("");
    const [customSectionOpen, setCustomSectionOpen] = useState(false);
    const [customSectionTitle, setCustomSectionTitle] = useState("");
    const accentSaveTimeout = useRef(null);
    const selectedRange = useRef(null);
    const fontSaveQueue = useRef(Promise.resolve());
    const latestFontChange = useRef(0);
    const savedResumeFont = useRef(DEFAULT_RESUME_FONT);

    useEffect(() => {
        const fetchResume = async () => {
            try {
                const { resume: loadedResume } = await getResumeById(id);
                setResume(loadedResume);
                setResumeTitle(loadedResume.title || "");
                setAccentColor(loadedResume.accentColor || DEFAULT_ACCENT);
                const loadedFont = loadedResume.fontFamily || DEFAULT_RESUME_FONT;
                setResumeFontFamily(loadedFont);
                savedResumeFont.current = loadedFont;
            } catch {
                setError("We couldn't load this resume. Please try again.");
            } finally {
                setLoading(false);
            }
        };
        fetchResume();
    }, [id]);

    useEffect(() => () => window.clearTimeout(accentSaveTimeout.current), []);

    useEffect(() => {
        const updateSelectionToolbar = () => {
            if (linkOpen) return;
            if (document.activeElement?.closest?.(".inline-format-toolbar")) return;
            const selection = window.getSelection();
            if (!selection?.rangeCount || selection.isCollapsed) {
                setSelectionPosition(null);
                selectedRange.current = null;
                return;
            }

            const anchor = selection.anchorNode?.nodeType === Node.ELEMENT_NODE
                ? selection.anchorNode
                : selection.anchorNode?.parentElement;
            if (!anchor?.closest(".editable-field[contenteditable='true']")) {
                setSelectionPosition(null);
                selectedRange.current = null;
                return;
            }

            const range = selection.getRangeAt(0);
            selectedRange.current = range.cloneRange();
            const rect = range.getBoundingClientRect();
            const padding = Math.min(150, window.innerWidth / 2);
            const left = Math.max(padding, Math.min(window.innerWidth - padding, rect.left + rect.width / 2));
            setSelectionPosition({ top: Math.max(12, rect.top - 52), left });
        };

        document.addEventListener("selectionchange", updateSelectionToolbar);
        window.addEventListener("resize", updateSelectionToolbar);
        window.addEventListener("scroll", updateSelectionToolbar, true);
        return () => {
            document.removeEventListener("selectionchange", updateSelectionToolbar);
            window.removeEventListener("resize", updateSelectionToolbar);
            window.removeEventListener("scroll", updateSelectionToolbar, true);
        };
    }, [linkOpen]);

    const allGroups = resume
        ? [...new Set(resume.blocks.map((block) => block.zoneId))]
            .flatMap((zoneId) => getZoneGroups(resume.blocks, zoneId))
        : [];
    const zones = resume ? [...new Set(resume.blocks.map((block) => block.zoneId))] : [];
    const groupsByZone = (zoneId) => getZoneGroups(resume?.blocks || [], zoneId);

    const handleFieldSave = useCallback(async (blockId, field, value) => {
        const block = resume?.blocks.find((item) => item.id === blockId);
        if (!block) return false;

        try {
            const result = await updateBlock(id, blockId, { ...block.data, [field]: value });
            setResume(result.resume);
            setSaveMsg("Changes saved");
            return true;
        } catch {
            setSaveMsg("Couldn't save this edit");
            return false;
        }
    }, [resume, id]);

    const persistBlocks = async (blocks, successMessage, errorMessage) => {
        try {
            const result = await updateBlocks(id, blocks);
            setResume(result.resume);
            setSaveMsg(successMessage);
            return result.resume;
        } catch {
            setSaveMsg(errorMessage);
            return null;
        }
    };

    const handleAddEntry = async (group) => {
        const { type, title, zoneId } = group;
        const groupId = type === "CUSTOM" ? group.groupId || crypto.randomUUID() : undefined;
        const nextOrder = resume.blocks
            .filter((block) => block.zoneId === zoneId)
            .reduce((maximum, block) => Math.max(maximum, block.order), -1) + 1;
        const newBlock = {
            id: crypto.randomUUID(),
            type,
            title,
            ...(groupId ? { groupId } : {}),
            zoneId,
            order: nextOrder,
            alignment: group.blocks[0].alignment || "left",
            data: type === "CUSTOM"
                ? { heading: "", subtitle: "", date: "", description: "", link: "" }
                : {},
        };

        const entries = group.type === "CUSTOM" && !group.groupId
            ? resume.blocks.map((block) => (
                group.blocks.some((entry) => entry.id === block.id)
                    ? { ...block, groupId }
                    : block
            ))
            : resume.blocks;
        const updatedResume = await persistBlocks(
            [...entries, newBlock],
            `${title} entry added`,
            `Couldn't add ${title.toLowerCase()} entry`
        );
        if (updatedResume) {
            setActiveBlockId(newBlock.id);
            document.getElementById(`resume-entry-${newBlock.id}`)?.scrollIntoView({
                behavior: "smooth",
                block: "center",
            });
        }
    };

    const handleAddCustomSection = async (event) => {
        event.preventDefault();
        const title = customSectionTitle.trim();
        if (!title) return;

        const zoneId = zones[0] || "main";
        const nextOrder = resume.blocks
            .filter((block) => block.zoneId === zoneId)
            .reduce((maximum, block) => Math.max(maximum, block.order), -1) + 1;
        const newBlock = {
            id: crypto.randomUUID(),
            type: "CUSTOM",
            title,
            groupId: crypto.randomUUID(),
            zoneId,
            order: nextOrder,
            alignment: "left",
            data: { heading: "", subtitle: "", date: "", description: "", link: "" },
        };

        const updatedResume = await persistBlocks(
            [...resume.blocks, newBlock],
            "",
            "Couldn't add custom section"
        );
        if (updatedResume) {
            setCustomSectionOpen(false);
            setCustomSectionTitle("");
            setActiveBlockId(newBlock.id);
        }
    };

    const handleRemoveEntry = async (group, blockId) => {
        if (group.blocks.length <= 1) return;
        const remainingEntries = group.blocks.filter((block) => block.id !== blockId);
        const ordered = groupsByZone(group.zoneId).flatMap((item) =>
            item.key === group.key ? remainingEntries : item.blocks
        );
        const updatedById = new Map(ordered.map((block, order) => [block.id, { ...block, order }]));
        const updatedBlocks = resume.blocks
            .filter((block) => block.id !== blockId)
            .map((block) => updatedById.get(block.id) || block);
        await persistBlocks(updatedBlocks, "Entry removed", "Couldn't remove entry");
    };

    const handleRemoveGroup = async (group) => {
        if (group.type === "HEADER") return;
        const ids = new Set(group.blocks.map((block) => block.id));
        const updatedBlocks = resume.blocks.filter((block) => !ids.has(block.id));
        await persistBlocks(updatedBlocks, "Section removed", "Couldn't remove section");
    };

    const handleMoveGroup = async (group, direction) => {
        const zoneGroups = groupsByZone(group.zoneId);
        const index = zoneGroups.findIndex((item) => item.key === group.key);
        const targetIndex = direction === "up" ? index - 1 : index + 1;
        if (targetIndex < 0 || targetIndex >= zoneGroups.length) return;

        [zoneGroups[index], zoneGroups[targetIndex]] = [zoneGroups[targetIndex], zoneGroups[index]];
        const ordered = zoneGroups.flatMap((item) => item.blocks);
        const updatedById = new Map(ordered.map((block, order) => [block.id, { ...block, order }]));
        const updatedBlocks = resume.blocks.map((block) => updatedById.get(block.id) || block);
        await persistBlocks(updatedBlocks, "Section order updated", "Couldn't update section order");
    };

    const handleMoveEntry = async (group, blockId, direction) => {
        const entries = [...group.blocks];
        const index = entries.findIndex((block) => block.id === blockId);
        const targetIndex = direction === "up" ? index - 1 : index + 1;
        if (targetIndex < 0 || targetIndex >= entries.length) return;
        [entries[index], entries[targetIndex]] = [entries[targetIndex], entries[index]];

        const ordered = groupsByZone(group.zoneId).flatMap((item) =>
            item.key === group.key ? entries : item.blocks
        );
        const updatedById = new Map(ordered.map((block, order) => [block.id, { ...block, order }]));
        const updatedBlocks = resume.blocks.map((block) => updatedById.get(block.id) || block);
        await persistBlocks(updatedBlocks, "Entry order updated", "Couldn't update entry order");
    };

    const handleSectionDrop = async (event, targetGroup) => {
        event.preventDefault();
        setDropTargetKey("");
        const sourceKey = event.dataTransfer.getData("text/plain") || draggedGroupKey;
        setDraggedGroupKey("");
        if (!sourceKey || sourceKey === targetGroup.key) return;

        const sourceGroup = allGroups.find((group) => group.key === sourceKey);
        if (!sourceGroup) return;

        const sourceIds = new Set(sourceGroup.blocks.map((block) => block.id));
        const remaining = resume.blocks.filter((block) => !sourceIds.has(block.id));
        const destination = remaining
            .filter((block) => block.zoneId === targetGroup.zoneId)
            .sort((a, b) => a.order - b.order);
        const targetIndex = destination.findIndex((block) => block.id === targetGroup.blocks[0].id);
        const movedBlocks = sourceGroup.blocks.map((block) => ({
            ...block,
            zoneId: targetGroup.zoneId,
        }));
        destination.splice(Math.max(0, targetIndex), 0, ...movedBlocks);

        const updatedById = new Map(destination.map((block, order) => [block.id, { ...block, order }]));
        if (sourceGroup.zoneId !== targetGroup.zoneId) {
            remaining
                .filter((block) => block.zoneId === sourceGroup.zoneId)
                .sort((a, b) => a.order - b.order)
                .forEach((block, order) => updatedById.set(block.id, { ...block, order }));
        }

        const updatedBlocks = resume.blocks.map((block) => updatedById.get(block.id) || block);
        await persistBlocks(updatedBlocks, "Section moved", "Couldn't move section");
    };

    const handleGroupAlignment = async (group, alignment) => {
        const ids = new Set(group.blocks.map((block) => block.id));
        const updatedBlocks = resume.blocks.map((block) =>
            ids.has(block.id) ? { ...block, alignment } : block
        );
        await persistBlocks(updatedBlocks, "Alignment updated", "Couldn't update alignment");
    };

    const saveAccentColor = useCallback(async (color) => {
        if (!resume || color === (resume.accentColor || DEFAULT_ACCENT)) return;
        try {
            const result = await updateResumeSettings(id, { accentColor: color });
            setResume(result.resume);
            setSaveMsg("Color saved");
        } catch {
            setAccentColor(resume.accentColor || DEFAULT_ACCENT);
            setSaveMsg("Couldn't save color");
        }
    }, [resume, id]);

    const handleAccentChange = (event) => {
        const color = event.target.value;
        setAccentColor(color);
        window.clearTimeout(accentSaveTimeout.current);
        accentSaveTimeout.current = window.setTimeout(() => saveAccentColor(color), 350);
    };

    const handleAccentBlur = () => {
        window.clearTimeout(accentSaveTimeout.current);
        return saveAccentColor(accentColor);
    };

    const handleResumeFontChange = (event) => {
        const fontFamily = event.currentTarget.value;
        if (fontFamily === resumeFontFamily) return;

        const changeId = ++latestFontChange.current;
        setResumeFontFamily(fontFamily);
        setFontSaving(true);
        setSaveMsg("Saving resume font...");

        fontSaveQueue.current = fontSaveQueue.current
            .then(() => updateResumeSettings(id, { fontFamily }, { timeout: 10000 }))
            .then(({ resume: updatedResume }) => {
                savedResumeFont.current = updatedResume.fontFamily || fontFamily;
                setResume((current) => current
                    ? { ...current, fontFamily: savedResumeFont.current }
                    : current);
                if (changeId === latestFontChange.current) {
                    setResumeFontFamily(savedResumeFont.current);
                    setSaveMsg("Resume font saved");
                }
            })
            .catch(() => {
                if (changeId === latestFontChange.current) {
                    setResumeFontFamily(savedResumeFont.current);
                    setSaveMsg("Couldn't save resume font");
                }
            })
            .finally(() => {
                if (changeId === latestFontChange.current) setFontSaving(false);
            });
    };

    const handleResumeTitleBlur = async () => {
        const title = resumeTitle.trim();
        if (!title) {
            setResumeTitle(resume.title || "");
            return;
        }
        if (title === resume.title) return;

        try {
            const result = await updateResumeSettings(id, { title });
            setResume(result.resume);
            setResumeTitle(result.resume.title);
            setSaveMsg("Resume name saved");
        } catch {
            setResumeTitle(resume.title || "");
            setSaveMsg("Couldn't save resume name");
        }
    };

    const applyTextCommand = (command, value) => {
        const range = selectedRange.current;
        if (!range || range.collapsed) return;

        const anchor = range.startContainer.nodeType === Node.ELEMENT_NODE
            ? range.startContainer
            : range.startContainer.parentElement;
        const editable = anchor?.closest(".editable-field");
        if (!editable) return;

        editable.focus();
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        document.execCommand(command, false, value);
        selectedRange.current = selection.rangeCount ? selection.getRangeAt(0).cloneRange() : null;
        window.setTimeout(() => editable.blur(), 0);
    };

    const beginDrag = (event, groupKey) => {
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", groupKey);
        setDraggedGroupKey(groupKey);
    };

    const openLinkToolbar = (event) => {
        event.preventDefault();
        const selection = window.getSelection();
        if (!selection?.rangeCount || selection.isCollapsed) return;
        selectedRange.current = selection.getRangeAt(0).cloneRange();
        setSelectionPosition((position) => {
            if (!position) return position;
            const padding = Math.min(180, window.innerWidth / 2);
            return {
                ...position,
                left: Math.max(padding, Math.min(window.innerWidth - padding, position.left)),
            };
        });
        setLinkUrl("");
        setLinkOpen(true);
    };

    const applyInlineLink = (event) => {
        event.preventDefault();
        const url = linkUrl.trim();
        const range = selectedRange.current;
        if (!url || !range) return;

        const anchor = range.startContainer.nodeType === Node.ELEMENT_NODE
            ? range.startContainer
            : range.startContainer.parentElement;
        const editable = anchor?.closest(".editable-field");
        editable?.focus();
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        document.execCommand("createLink", false, normalizeLink(url));
        selectedRange.current = null;
        setLinkOpen(false);
        setSelectionPosition(null);
        window.setTimeout(() => editable?.blur(), 0);
    };

    const hasTwoColumns = zones.length > 1;

    if (loading) return <><Navbar /><main className="page-loading">Loading your resume...</main></>;
    if (error || !resume) return <><Navbar /><main className="page-error">{error || "Resume not found."}</main></>;

    return (
        <>
            <Navbar />
            <div className="editor-workspace">
                <aside className="editor-sidebar">
                    <button className="back-btn" onClick={() => navigate("/dashboard")}>← All resumes</button>
                    <div className="sidebar-heading">
                        <span className="eyebrow">YOUR DOCUMENT</span>
                        <input
                            id="resume-title"
                            className="resume-title-input"
                            aria-label="Resume name"
                            value={resumeTitle}
                            onChange={(event) => setResumeTitle(event.target.value)}
                            onBlur={handleResumeTitleBlur}
                            onKeyDown={(event) => {
                                if (event.key === "Enter") event.currentTarget.blur();
                                if (event.key === "Escape") {
                                    setResumeTitle(resume.title || "");
                                    event.currentTarget.blur();
                                }
                            }}
                        />
                        <p>{resume.templateName}</p>
                    </div>

                    <div className="accent-control">
                        <label htmlFor="resume-accent">Accent color</label>
                        <div className="accent-control-input">
                            <input
                                id="resume-accent"
                                type="color"
                                value={accentColor}
                                onChange={handleAccentChange}
                                onBlur={handleAccentBlur}
                            />
                            <span>{accentColor.toUpperCase()}</span>
                        </div>
                        <p>Your resume updates as you choose a color.</p>
                    </div>

                    <div className="resume-font-control">
                        <label htmlFor="resume-font">Resume font</label>
                        <select
                            id="resume-font"
                            value={resumeFontFamily}
                            onChange={handleResumeFontChange}
                        >
                            {RESUME_FONTS.map((font) => (
                                <option key={font.name} value={font.name} style={{ fontFamily: font.stack }}>
                                    {font.name}
                                </option>
                            ))}
                        </select>
                        <p aria-live="polite">
                            {fontSaving ? "Saving font…" : "Changes the font across your entire resume."}
                        </p>
                    </div>

                    <div className="section-list">
                        <div className="section-list-heading">
                            <span className="eyebrow">SECTIONS</span>
                            <button
                                className="custom-section-add"
                                aria-label="Add custom section"
                                title="Add custom section"
                                onClick={() => setCustomSectionOpen(true)}
                            >＋</button>
                        </div>
                        {zones.map((zoneId) => (
                            <div className="zone-section" key={zoneId}>
                                {zones.length > 1 && <p className="zone-label">{zoneId}</p>}
                                {groupsByZone(zoneId).map((group, groupIndex, zoneGroups) => (
                                    <div
                                        key={group.key}
                                        className={`section-nav-group ${group.blocks.some((block) => block.id === activeBlockId) ? "active" : ""} ${dropTargetKey === group.key ? "is-drop-target" : ""}`}
                                        onDragOver={(event) => {
                                            event.preventDefault();
                                            setDropTargetKey(group.key);
                                        }}
                                        onDragLeave={() => setDropTargetKey("")}
                                        onDrop={(event) => handleSectionDrop(event, group)}
                                    >
                                        <div className="section-nav-heading">
                                            <button
                                                className="section-nav-title"
                                                onClick={() => document.getElementById(`resume-section-${group.key}`)?.scrollIntoView({
                                                    behavior: "smooth",
                                                    block: "center",
                                                })}
                                            >
                                                {group.title}
                                                {group.repeatable && <span className="entry-count">{group.blocks.length}</span>}
                                            </button>
                                            {group.repeatable && (
                                                <button
                                                    className="section-add-entry"
                                                    aria-label={`Add another ${getEntryKind(group.type)}`}
                                                    title={`Add another ${getEntryKind(group.type)}`}
                                                    onClick={() => handleAddEntry(group)}
                                                >＋</button>
                                            )}
                                            {group.type === "HEADER" && (
                                                <div className="alignment-switch" role="group" aria-label="Header alignment">
                                                    {["left", "center", "right"].map((alignment) => (
                                                        <button
                                                            key={alignment}
                                                            className={(group.blocks[0].alignment || "left") === alignment ? "selected" : ""}
                                                            aria-label={`Align header ${alignment}`}
                                                            title={`Align header ${alignment}`}
                                                            onClick={() => handleGroupAlignment(group, alignment)}
                                                        >{alignment === "left" ? "⇤" : alignment === "center" ? "↔" : "⇥"}</button>
                                                    ))}
                                                </div>
                                            )}
                                            <div className="section-controls">
                                                <button
                                                    aria-label={`Move ${group.title} section up`}
                                                    title="Move section up"
                                                    disabled={groupIndex === 0}
                                                    onClick={() => handleMoveGroup(group, "up")}
                                                >↑</button>
                                                <button
                                                    aria-label={`Move ${group.title} section down`}
                                                    title="Move section down"
                                                    disabled={groupIndex === zoneGroups.length - 1}
                                                    onClick={() => handleMoveGroup(group, "down")}
                                                >↓</button>
                                                {group.type !== "HEADER" && group.type !== "SUMMARY" && (!group.repeatable || group.type === "CUSTOM") && (
                                                    <button
                                                        className="remove-section-control"
                                                        aria-label={`Delete ${group.title} section`}
                                                        title="Delete section"
                                                        onClick={() => handleRemoveGroup(group)}
                                                    >×</button>
                                                )}
                                            </div>
                                        </div>
                                        {group.repeatable && group.blocks.map((block, entryIndex) => {
                                            const field = getEntryNameField(group.type);
                                            const fallback = `${group.type === "CUSTOM" ? "Item" : group.title} ${entryIndex + 1}`;
                                            const entryTitle = richTextToPlainText(block.data?.[field]).trim() || fallback;
                                            return (
                                                <div className="section-entry-row" key={block.id}>
                                                    <button
                                                        className="section-entry-select"
                                                        onClick={() => {
                                                            setActiveBlockId(block.id);
                                                            document.getElementById(`resume-entry-${block.id}`)?.scrollIntoView({
                                                                behavior: "smooth",
                                                                block: "center",
                                                            });
                                                        }}
                                                    >
                                                        <span className="entry-index">{entryIndex + 1}</span>
                                                        <span>{entryTitle}</span>
                                                    </button>
                                                    <div className="section-controls entry-controls">
                                                        <button
                                                            aria-label={`Move ${fallback} up`}
                                                            title="Move entry up"
                                                            disabled={entryIndex === 0}
                                                            onClick={() => handleMoveEntry(group, block.id, "up")}
                                                        >↑</button>
                                                        <button
                                                            aria-label={`Move ${fallback} down`}
                                                            title="Move entry down"
                                                            disabled={entryIndex === group.blocks.length - 1}
                                                            onClick={() => handleMoveEntry(group, block.id, "down")}
                                                        >↓</button>
                                                        {group.blocks.length > 1 && (
                                                            <button
                                                                className="remove-section-control"
                                                                aria-label={`Remove ${fallback}`}
                                                                title="Remove entry"
                                                                onClick={() => handleRemoveEntry(group, block.id)}
                                                            >−</button>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                ))}
                            </div>
                        ))}
                    </div>
                    {saveMsg && <p className="save-status" role="status">{saveMsg}</p>}
                </aside>

                <main className="editor-main">
                    <header className="editor-toolbar">
                        <div>
                            <span className="eyebrow">LIVE EDITOR</span>
                            <h2>Make every detail count</h2>
                            <p>Select text to change its formatting, font, or color, or add a link.</p>
                        </div>
                        <button className="btn btn-secondary" onClick={() => navigate(`/preview/${id}`)}>Preview & export</button>
                    </header>

                    <div className="editor-preview-wrap">
                        <div
                            className="resume-page"
                            style={{
                                "--resume-accent": accentColor,
                                fontFamily: getResumeFontStack(resumeFontFamily),
                            }}
                        >
                            <div className={`resume-zones ${hasTwoColumns ? "resume-zones--two" : ""}`}>
                                {zones.map((zoneId) => (
                                    <div key={zoneId} className="resume-zone">
                                        {groupsByZone(zoneId).map((group) => {
                                            const alignment = group.blocks[0].alignment || "left";
                                            const hasMultipleEntries = group.repeatable && group.blocks.length > 1;
                                            return (
                                                <section
                                                    id={`resume-section-${group.key}`}
                                                    key={group.key}
                                                    className={`resume-section ${dropTargetKey === group.key ? "is-drop-target" : ""}`}
                                                    style={{ textAlign: alignment, "--resume-alignment": alignment }}
                                                    onDragOver={(event) => {
                                                        event.preventDefault();
                                                        setDropTargetKey(group.key);
                                                    }}
                                                    onDragLeave={() => setDropTargetKey("")}
                                                    onDrop={(event) => handleSectionDrop(event, group)}
                                                >
                                                    {["top", "right", "bottom", "left"].map((edge) => (
                                                        <div
                                                            key={edge}
                                                            className={`section-drag-edge section-drag-edge-${edge}`}
                                                            draggable
                                                            aria-hidden="true"
                                                            title={`Drag ${group.title} by its border`}
                                                            onDragStart={(event) => beginDrag(event, group.key)}
                                                            onDragEnd={() => {
                                                                setDraggedGroupKey("");
                                                                setDropTargetKey("");
                                                            }}
                                                        />
                                                    ))}
                                                    {(group.type !== "HEADER" || group.repeatable) && (
                                                        <div className="resume-section-heading">
                                                            {group.type !== "HEADER" && <h3 className="preview-block-title">{group.title}</h3>}
                                                            {group.repeatable && (
                                                                <button
                                                                    className="page-add-entry"
                                                                    aria-label={`Add another ${getEntryKind(group.type)}`}
                                                                    title={`Add another ${getEntryKind(group.type)}`}
                                                                    onClick={() => handleAddEntry(group)}
                                                                >＋</button>
                                                            )}
                                                        </div>
                                                    )}
                                                    {group.blocks.map((block) => (
                                                        <div
                                                            className={`resume-entry-wrap ${activeBlockId === block.id ? "resume-entry-active" : ""} ${hasMultipleEntries ? "has-entry-remove" : ""}`}
                                                            key={block.id}
                                                            onClick={() => setActiveBlockId(block.id)}
                                                        >
                                                            {hasMultipleEntries && (
                                                                <button
                                                                    className="page-entry-remove"
                                                                    aria-label={`Remove row ${group.blocks.indexOf(block) + 1} from ${group.title}`}
                                                                    title="Remove this row"
                                                                    onClick={() => handleRemoveEntry(group, block.id)}
                                                                >−</button>
                                                            )}
                                                            <BlockEditable
                                                                block={block}
                                                                onActivate={() => setActiveBlockId(block.id)}
                                                                onFieldSave={handleFieldSave}
                                                            />
                                                        </div>
                                                    ))}
                                                </section>
                                            );
                                        })}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </main>
            </div>

            {selectionPosition && (
                <div
                    className={`inline-format-toolbar ${linkOpen ? "link-open" : ""}`}
                    style={{ top: selectionPosition.top, left: selectionPosition.left }}
                    role="toolbar"
                    aria-label="Format selected text"
                    onMouseDown={(event) => {
                        if (event.target.closest("button")) event.preventDefault();
                    }}
                >
                    <button aria-label="Bold" title="Bold" onClick={() => applyTextCommand("bold")}>
                        <strong>B</strong>
                    </button>
                    <button aria-label="Italic" title="Italic" onClick={() => applyTextCommand("italic")}>
                        <em>I</em>
                    </button>
                    <button aria-label="Add link" title="Add link" onClick={openLinkToolbar}>↗</button>
                    <select
                        aria-label="Font style"
                        title="Font style"
                        value={textFontFamily}
                        onChange={(event) => {
                            const font = event.target.value;
                            setTextFontFamily("");
                            const selectedFont = RESUME_FONTS.find((option) => option.name === font);
                            applyTextCommand("fontName", selectedFont?.commandFamily || font);
                        }}
                    >
                        <option value="" disabled>Font</option>
                        {RESUME_FONTS.map((font) => (
                            <option key={font.name} value={font.name} style={{ fontFamily: font.stack }}>
                                {font.name}
                            </option>
                        ))}
                    </select>
                    <label
                        className="font-color-control"
                        title="Text color"
                        style={{ "--font-color": fontColor }}
                    >
                        <span aria-hidden="true">A</span>
                        <input
                            type="color"
                            aria-label="Text color"
                            value={fontColor}
                            onChange={(event) => {
                                setFontColor(event.target.value);
                                applyTextCommand("foreColor", event.target.value);
                            }}
                        />
                    </label>
                    {linkOpen && (
                        <form className="inline-link-form" onSubmit={applyInlineLink}>
                            <label className="sr-only" htmlFor="inline-link-url">Link URL</label>
                            <input
                                id="inline-link-url"
                                type="text"
                                inputMode="url"
                                value={linkUrl}
                                onChange={(event) => setLinkUrl(event.target.value)}
                                placeholder="Paste a link"
                                autoFocus
                                required
                            />
                            <button type="submit">Apply</button>
                            <button type="button" aria-label="Cancel link" onClick={() => setLinkOpen(false)}>×</button>
                        </form>
                    )}
                </div>
            )}

            {customSectionOpen && (
                <div className="modal-overlay" onMouseDown={() => setCustomSectionOpen(false)}>
                    <section
                        className="modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="custom-section-heading"
                        onMouseDown={(event) => event.stopPropagation()}
                    >
                        <div>
                            <span className="eyebrow">MAKE IT YOURS</span>
                            <h2 id="custom-section-heading">Add a custom section</h2>
                            <p>Name the section, then add rows with a title, details, date, link, and description.</p>
                        </div>
                        <form onSubmit={handleAddCustomSection}>
                            <div className="form-group">
                                <label htmlFor="custom-section-title">Section title</label>
                                <input
                                    id="custom-section-title"
                                    value={customSectionTitle}
                                    onChange={(event) => setCustomSectionTitle(event.target.value)}
                                    placeholder="e.g. Coursework, Publications"
                                    autoFocus
                                    required
                                />
                            </div>
                            <div className="modal-buttons">
                                <button type="button" className="modal-cancel" onClick={() => setCustomSectionOpen(false)}>Cancel</button>
                                <button className="btn btn-primary" type="submit">Add section</button>
                            </div>
                        </form>
                    </section>
                </div>
            )}
        </>
    );
};

export default Editor;
