import api from "./axiosInstance";
import type { Usuarios } from "../types/usuarios";

export const getUsuarios = async (): Promise<Usuarios[]> => {
    const { data } = await api.get("/usuarios");
    return data;
};

export const crearUsuario = async (usuario: Omit<Usuarios, "id">) => {
    const { data } = await api.post("/usuarios", usuario);
    return data;
};

export const eliminarUsuario = async (id: number) => {
    const { data } = await api.delete(`/usuarios/${id}`);
    return data;
};