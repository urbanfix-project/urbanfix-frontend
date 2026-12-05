
import {
  BrowserRouter,
  Link,
  Route,
  Routes,
} from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute";
import { useAuth } from "./context/useAuth";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";

import AdminHome from "./pages/admin/AdminHome";
import AdminUsers from "./pages/admin/AdminUsers";

import TecnicoHome from "./pages/tecnico/TecnicoHome";
import TecnicoWork from "./pages/tecnico/TecnicoWork";

import ClienteHome from "./pages/cliente/ClienteHome";
import NuevaSolicitud from "./pages/cliente/NuevaSolicitud";

// Aviso para rutas sin pantalla implementada.
// No reemplaza los diseños definitivos de Figma.
function PaginaNoDisponible({ titulo, mensaje }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F7F9FE]">
      <header className="border-b border-slate-200 bg-white px-5 py-4">
        <div className="mx-auto max-w-[1100px]">
          <Link
            to="/"
            aria-label="UrbanFix - Volver al inicio"
            className="text-2xl font-extrabold tracking-tight"
          >
            <span className="text-[#011659]">Urban</span>
            <span className="text-[#FF5F15]">Fix</span>
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-5 py-16">
        <section className="w-full max-w-lg text-center">
          <h1 className="text-3xl font-bold text-[#011659]">
            {titulo}
          </h1>

          <p className="mt-5 text-base leading-7 text-slate-600">
            {mensaje}
          </p>

          <Link
            to="/"
            className="mt-8 inline-flex min-h-12 items-center justify-center rounded-full bg-[#FF6422] px-7 text-base font-semibold text-white transition hover:bg-[#E9500C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6422]"
          >
            Volver al inicio
          </Link>
        </section>
      </main>
    </div>
  );
}

function App() {
  const { user } = useAuth();

  const isAuthenticated = Boolean(user);

  const userRole = String(user?.role ?? "")
    .trim()
    .toUpperCase();

  const isClient = [
    "CLIENT",
    "CLIENTE",
    "CUSTOMER",
  ].includes(userRole);

  const isTechnician = [
    "TECHNICIAN",
    "TECNICO",
    "TÉCNICO",
  ].includes(userRole);

  const isAdmin = [
    "ADMIN",
    "ADMINISTRADOR",
  ].includes(userRole);

  return (
    <BrowserRouter>
      <Routes>
        {/* HOME PÚBLICO */}
        <Route path="/" element={<Home />} />

        {/* AUTENTICACIÓN */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* FAQ - pantalla definitiva pendiente de Figma */}
        <Route
          path="/faq"
          element={
            <PaginaNoDisponible
              titulo="Preguntas frecuentes"
              mensaje="Esta sección todavía no está implementada en esta versión de UrbanFix."
            />
          }
        />

        {/* SOPORTE - pantalla definitiva pendiente de Figma */}
        <Route
          path="/soporte"
          element={
            <PaginaNoDisponible
              titulo="Soporte"
              mensaje="Esta sección todavía no está implementada en esta versión de UrbanFix."
            />
          }
        />

        {/* CLIENTE */}
        <Route
          element={
            <ProtectedRoute
              isAllowed={isAuthenticated && isClient}
            />
          }
        >
          <Route
            path="/cliente"
            element={<ClienteHome />}
          />

          <Route
            path="/cliente/nueva-solicitud"
            element={<NuevaSolicitud />}
          />
        </Route>

        {/* TÉCNICO */}
        <Route
          element={
            <ProtectedRoute
              isAllowed={isAuthenticated && isTechnician}
            />
          }
        >
          <Route
            path="/tecnico"
            element={<TecnicoHome />}
          />

          <Route
            path="/tecnico/trabajos"
            element={<TecnicoWork />}
          />
        </Route>

        {/* ADMINISTRADOR */}
        <Route
          element={
            <ProtectedRoute
              isAllowed={isAuthenticated && isAdmin}
            />
          }
        >
          <Route
            path="/admin"
            element={<AdminHome />}
          />

          <Route
            path="/admin/usuarios"
            element={<AdminUsers />}
          />
        </Route>

        {/* CUALQUIER RUTA DESCONOCIDA */}
        <Route
          path="*"
          element={
            <PaginaNoDisponible
              titulo="Página no encontrada"
              mensaje="La dirección que intentaste abrir no existe en UrbanFix. Podés volver al inicio para continuar."
            />
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
