import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginForm } from "../validations/loginSchema";
import { useAuth } from "../context/authContext";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

export default function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [error, setError] = useState("");

const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
});

const onSubmit = async (datos: LoginForm) => {
    try {
        await login(datos);
        navigate("/dashboard");
    } catch {
        setError("Credenciales inválidas");
    }
};

return (
    <form onSubmit={handleSubmit(onSubmit)}>
        <input {...register("email")} placeholder="Correo" />
        {errors.email && <p>{errors.email.message}</p>}
        <input {...register("contrase_a")} type="password" placeholder="Contraseña" />
        {errors.contrase_a && <p>{errors.contrase_a.message}</p>}{error && <p>{error}</p>}
        <button type="submit">Ingresar</button>
    </form>
    );
}