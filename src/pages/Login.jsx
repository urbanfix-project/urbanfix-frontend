import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { loginRequest } from "../services/authService";
import Navbar from "../components/Navbar";
import imagenLogin from "../assets/login/UrbanFix_login_Figma_1440.webp";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const emailError = submitted && !email.trim();
  const passwordError = submitted && !password.trim();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitted(true);
    setError("");

    if (!email.trim() || !password.trim()) return;

    setLoading(true);

    try {
      const response = await loginRequest({
        email: email.trim(),
        password,
      });

      const { user, token } = response.data;

      if (!user || !token) {
        setError("No pudimos completar el inicio de sesión. Intentá nuevamente.");
        return;
      }

      const role = String(user.role ?? "").trim().toUpperCase();
      let destino;

      if (["ADMIN", "ADMINISTRADOR"].includes(role)) {
        destino = "/admin";
      } else if (["TECNICO", "TÉCNICO", "TECHNICIAN"].includes(role)) {
        destino = "/tecnico";
      } else if (["CLIENTE", "CLIENT", "CUSTOMER"].includes(role)) {
        destino = "/cliente";
      } else {
        setError("No pudimos identificar tu perfil. Contactá a soporte.");
        return;
      }

      login(user, token);
      navigate(destino);
    } catch (err) {
      console.error("Error al iniciar sesión:", err.response?.data || err);
      setError(err.response?.data?.message || "Credenciales inválidas");
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (invalid) =>
    `h-11 w-full rounded-full border bg-white px-5 text-sm text-[#0F172A] outline-none transition placeholder:text-[#94A3B8] focus:ring-2 focus:ring-offset-1 ${
      invalid
        ? "border-[#DB3B2E] focus:border-[#DB3B2E] focus:ring-red-100"
        : "border-[#A9B9D4] focus:border-[#011659] focus:ring-blue-100"
    }`;

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      <main className="relative min-h-[calc(100dvh-60px)] overflow-hidden bg-[#EEF5FF]">
        {/* Fondo original de Figma en escritorio. */}
        <img
          src={imagenLogin}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden h-full w-full object-cover object-center lg:block"
        />

        {/* En celular, la imagen aparece separada del formulario. */}
        <img
          src={imagenLogin}
          alt=""
          aria-hidden="true"
          className="h-[190px] w-full object-cover object-[28%_center] sm:h-[260px] lg:hidden"
        />

        <div className="relative mx-auto flex w-full max-w-[1200px] justify-center px-4 py-7 sm:px-6 lg:min-h-[calc(100dvh-60px)] lg:items-center lg:justify-end lg:px-10 lg:py-12">
          <section
            aria-labelledby="login-titulo"
            className="w-full max-w-[460px] rounded-[22px] bg-white px-6 py-8 shadow-[0_12px_36px_rgba(1,22,89,0.13)] sm:px-9 sm:py-10"
          >
            <div className="mb-7 text-[25px] font-extrabold tracking-tight" aria-label="UrbanFix">
              <span className="text-[#011659]">Urban</span>
              <span className="text-[#FF5F15]">Fix</span>
            </div>

            <h1 id="login-titulo" className="mb-6 text-base font-semibold text-[#011659]">
              Inicia sesión
            </h1>

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div>
                <label htmlFor="login-email" className="mb-1.5 block px-1 text-xs font-medium text-[#011659]">
                  Correo electrónico
                </label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="mimail@gmail.com"
                  aria-invalid={Boolean(emailError)}
                  aria-describedby={emailError ? "login-email-error" : undefined}
                  className={inputClass(emailError)}
                />
                {emailError && (
                  <p id="login-email-error" className="mt-1.5 px-1 text-xs text-[#DB3B2E]">
                    El correo electrónico es obligatorio.
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="login-password" className="mb-1.5 block px-1 text-xs font-medium text-[#011659]">
                  Contraseña
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Contraseña"
                    aria-invalid={Boolean(passwordError || error)}
                    aria-describedby={passwordError ? "login-password-error" : undefined}
                    className={`${inputClass(passwordError || error)} pr-12`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                    aria-pressed={showPassword}
                    className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-[#64748B] hover:text-[#011659] focus-visible:outline-2 focus-visible:outline-[#FF5F15]"
                  >
                    {showPassword ? (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 5.2A10 10 0 0112 5c4.5 0 8.3 2.9 9.5 7a12 12 0 01-3.4 5.1M6.2 6.2A12.8 12.8 0 002.5 12C3.7 16.1 7.5 19 12 19c1.1 0 2.1-.2 3.1-.5" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.5 12C3.7 8 7.5 5 12 5s8.3 3 9.5 7c-1.2 4-5 7-9.5 7s-8.3-3-9.5-7z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
                {passwordError && (
                  <p id="login-password-error" className="mt-1.5 px-1 text-xs text-[#DB3B2E]">
                    La contraseña es obligatoria.
                  </p>
                )}
              </div>

              {error && !passwordError && (
                <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs text-[#DB3B2E]">
                  {error}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
                <label className="flex cursor-pointer items-center gap-2 text-[#011659]">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(event) => setRememberMe(event.target.checked)}
                    className="h-4 w-4 cursor-pointer accent-[#3B82F6]"
                  />
                  <span>Recordarme</span>
                </label>
                <button
                  type="button"
                  onClick={() => navigate("/recuperar-contrasena")}
                  className="text-[#011659] hover:text-[#FF5F15] hover:underline focus-visible:outline-2 focus-visible:outline-[#FF5F15]"
                >
                  ¿Olvidaste tu contraseña?
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#06195F] px-6 text-base font-semibold text-white shadow-sm transition hover:bg-[#011040] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF5F15]"
              >
                {loading ? (
                  <>
                    <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" aria-hidden="true" />
                    Ingresando...
                  </>
                ) : (
                  "Iniciar sesión"
                )}
              </button>
            </form>

            <div className="mt-7 border-t border-[#EEF0F4] pt-6">
              <p className="text-center text-xs text-[#011659]">
                ¿No estás registrado?{" "}
                <Link to="/register" className="font-semibold text-[#FF5F15] hover:underline focus-visible:outline-2 focus-visible:outline-[#FF5F15]">
                  Regístrate
                </Link>
              </p>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
