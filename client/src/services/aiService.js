import api from "./api";

export const formatResumeText = async (sectionName, text) => {
    const { data } = await api.post("/ai/format", { sectionName, text });
    return data;
};
