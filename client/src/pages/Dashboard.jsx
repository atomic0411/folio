import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/NavBar";
import ResumeCard from "../components/ResumeCard";
import { getResumes, deleteResume } from "../services/resumeService";

const DashBoard = () => {
    const navigate = useNavigate();
    const [resumes, setResumes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchResumes = async () => {
            try {
                const data = await getResumes();
                setResumes(data.resumes);
            } catch {
                setError("Failed to load resumes.");
            } finally {
                setLoading(false);
            }
        };
        fetchResumes();
    }, []);

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this resume?")) return;
        try {
            await deleteResume(id);
            setResumes((prev) => prev.filter((r) => r._id !== id));
        } catch {
            alert("Failed to delete resume.");
        }
    };

    return (
        <>
            <Navbar />
            <main className="dashboard">
                <div className="dashboard-header">
                    <div className="dashboard-copy">
                        <span className="eyebrow">YOUR WORKSPACE</span>
                        <h1>Your story, thoughtfully told.</h1>
                        <p>Pick up where you left off or start something new.</p>
                    </div>
                    <button className="btn btn-primary create-btn" onClick={() => navigate("/templates")}>
                        <span aria-hidden="true">＋</span> Create a resume
                    </button>
                </div>

                <div className="dashboard-section-heading">
                    <h2>Recent resumes</h2>
                    {!loading && !error && <span>{resumes.length} {resumes.length === 1 ? "document" : "documents"}</span>}
                </div>

                {loading && <div className="empty-state"><p>Loading your resumes...</p></div>}
                {error && <p className="form-message form-message-error">{error}</p>}
                {!loading && !error && resumes.length === 0 && (
                    <div className="empty-state">
                        <div className="empty-state-icon" aria-hidden="true">✳</div>
                        <h2>A fresh page is waiting.</h2>
                        <p>Choose a template and turn your experience into a resume you’re proud to share.</p>
                        <button className="btn btn-primary" onClick={() => navigate("/templates")}>Explore templates</button>
                    </div>
                )}

                <div className="resume-grid">
                    {resumes.map((resume) => (
                        <ResumeCard key={resume._id} resume={resume} onDelete={handleDelete} />
                    ))}
                </div>
            </main>
        </>
    );
};

export default DashBoard;
