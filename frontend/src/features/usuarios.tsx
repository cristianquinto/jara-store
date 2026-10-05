import { useEffect, useState } from "react";
import { getUsuarios } from "../api/usuariosApi";
import type { Usuarios } from "../types/usuarios";

export default function Usuarios() {
    const [usuarios, setUsuarios] = useState<Usuarios[]>([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState<string | null>(null);
    
    useEffect(() => {
        getUsuarios()
        .then(setUsuarios)
        .catch(() => setError("No se pudieron cargar los usuarios"))
        .finally(() => setCargando(false));
    }, []);
    
    if (cargando) return <p>Cargando...</p>;
    if (error) return <p>{error}</p>;
return (
    <ul>
        {usuarios.map((u) => (
        <li key={u.id}>{u.nombre} — {u.correo}</li>
        ))}
    </ul>
    );
}