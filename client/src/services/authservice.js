import api from "./api";

export const register = async (userData) => {

    const { data } = await api.post("/signup", userData);

    return data;

};

export const login = async (userData) => {

    const { data } = await api.post("/login", userData);

    return data;

};

export const logout = async () => {

    const { data } = await api.get("/logout");

    return data;

};