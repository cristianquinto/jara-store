
export interface Usuarios {
    id: number;
    nombre: string;
    correo: string;
    rol: string;
}

export interface CrearUsuarioInput {
    nombre: string;
    email: string;
    contrase_a: string;
    rolId: number;
}

export interface ActualizarUsuarioInput {
    nombre?: string;
    email?: string;
    contrase_a?: string;
    rolId?: number;
    estado?: string;
}

