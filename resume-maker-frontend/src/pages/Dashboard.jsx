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
            } catch (err) {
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
        } catch (err) {
            alert("Failed to delete resume.");
        }
    };

    return (
        <>
            <Navbar />
            <div className="dashboard">
                <div className="dashboard-header">
                    <h1>My Resumes</h1>
                    <button className="create-btn" onClick={() => navigate("/templates")}>
                        + Create Resume
                    </button>
                </div>

                {loading && <p>Loading...</p>}
                {error && <p className="error-message">{error}</p>}

                {!loading && !error && resumes.length === 0 && (
                    <div className="empty">
                        <p>No resumes yet. Click "Create Resume" to get started.</p>
                    </div>
                )}

                <div className="resume-grid">
                    {resumes.map((resume) => (
                        <ResumeCard key={resume._id} resume={resume} onDelete={handleDelete} />
                    ))}
                </div>
            </div>
        </>
    );
};

export default DashBoard;
