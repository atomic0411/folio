import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/NavBar";
import TemplateCard from "../components/TemplateCard";
import { getTemplates, createResume } from "../services/resumeService";

const Templates = () => {
    const navigate = useNavigate();
    const [templates, setTemplates] = useState([]);
    const [loading,   setLoading]   = useState(true);
    const [error,     setError]     = useState("");

    // modal state
    const [selectedId, setSelectedId] = useState(null);
    const [titleInput, setTitleInput] = useState("");
    const [creating,   setCreating]   = useState(false);

    useEffect(() => {
        const fetch_ = async () => {
            try {
                const data = await getTemplates();
                setTemplates(data.templates);
            } catch {
                setError("Failed to load templates.");
            } finally {
                setLoading(false);
            }
        };
        fetch_();
    }, []);

    const openModal  = (templateId) => { setSelectedId(templateId); setTitleInput(""); };
    const closeModal = () => { setSelectedId(null); setTitleInput(""); };

    const handleCreate = async (e) => {
        e.preventDefault();
        if (!titleInput.trim()) return;
        setCreating(true);
        try {
            const data = await createResume(selectedId, titleInput.trim());
            navigate(`/editor/${data.resume._id}`);
        } catch {
            alert("Failed to create resume.");
            setCreating(false);
        }
    };

    return (
        <>
            <Navbar />
            <div className="template-page">
                <h1>Choose a Template</h1>

                {loading && <p>Loading templates...</p>}
                {error   && <p className="error-message">{error}</p>}

                <div className="template-grid">
                    {templates.map((t) => (
                        <TemplateCard key={t.templateId} template={t} onUse={openModal} />
                    ))}
                </div>
            </div>

            {/* ── title modal ── */}
            {selectedId && (
                <div className="modal-overlay" onClick={closeModal}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <h2>Name your resume</h2>
                        <form onSubmit={handleCreate}>
                            <div className="form-group">
                                <label>Resume Title</label>
                                <input
                                    type="text"
                                    placeholder="e.g. Software Engineer Resume"
                                    value={titleInput}
                                    onChange={(e) => setTitleInput(e.target.value)}
                                    autoFocus
                                    required
                                />
                            </div>
                            <div className="modal-buttons">
                                <button type="button" className="modal-cancel" onClick={closeModal}>Cancel</button>
                                <button type="submit" className="btn" disabled={creating || !titleInput.trim()}>
                                    {creating ? "Creating..." : "Create"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
};

export default Templates;
