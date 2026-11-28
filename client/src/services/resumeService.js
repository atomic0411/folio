import api from "./api";

export const getTemplates = async () => {

    const { data } = await api.get("/templates");

    return data;

};

export const getResumes = async () => {

    const { data } = await api.get("/resumes");

    return data;

};

export const createResume = async (templateId, title) => {

    const { data } = await api.post("/resumes", { templateId, title });

    return data;

};

export const getResumeById = async (id) => {

    const { data } = await api.get(`/resumes/${id}`);

    return data;

};

export const updateBlock = async (resumeId, blockId, blockData) => {

    const { data } = await api.patch(

        `/resumes/${resumeId}/blocks/${blockId}`,

        {

            data: blockData,

        }

    );

    return data;

};

export const updateBlocks = async (resumeId, blocks) => {

    const { data } = await api.put(`/resumes/${resumeId}/blocks`, { blocks });

    return data;

};

export const updateResumeSettings = async (id, settings, config) => {

    const { data } = await api.patch(`/resumes/${id}`, settings, config);

    return data;

};

export const deleteResume = async (id) => {

    const { data } = await api.delete(`/resumes/${id}`);

    return data;

};