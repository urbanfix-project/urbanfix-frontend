
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const publicRoutes = [
    "/",
    "/login",
    "/register",
    "/oficios",
    "/como-funciona",
    "/nosotros",
    "/faq",
    "/soporte",
  ];

  const isPublic = publicRoutes.includes(location.pathname);
  const role = String(user?.role ?? "").trim().toUpperCase();

  const isAdmin = ["ADMIN", "ADMINISTRADOR"].includes(role);
  const isClient = ["CLIENT", "CLIENTE", "CUSTOMER"].includes(role);
  const isTechnician = [
    "TECHNICIAN",
    "TECNICO",
    "TÉCNICO",
  ].includes(role);

  const initials = String(user?.name || "Usuario")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("");

  const links = isPublic
    ? [
        { label: "Oficios", to: "/#oficios" },
        { label: "¿Cómo funciona?", to: "/#como-funciona" },
        { label: "Nosotros", to: "/#nosotros" },
        { label: "FAQ", to: "/faq" },
        { label: "Soporte", to: "/soporte" },
      ]
    : isAdmin
      ? [
          { label: "Gestión usuarios", to: "/admin/usuarios" },
          { label: "Monitoreo de solicitudes", to: "/admin" },
        ]
      : isClient
        ? [
            { label: "Mis solicitudes", to: "/cliente" },
            { label: "Soporte", to: "/soporte" },
          ]
        : isTechnician
          ? [
              { label: "Solicitudes Disponibles", to: "/tecnico" },
              { label: "Mis trabajos", to: "/tecnico/trabajos" },
            ]
          : [];

  const homePath = isPublic
    ? "/"
    : isAdmin
      ? "/admin"
      : isClient
        ? "/cliente"
        : "/tecnico";

  const closeMenu = () => setMenuOpen(false);

  // Desplazamiento suave hacia una sección del Home.
  const scrollToSection = (id) => {
    const section = document.getElementById(id);

    if (!section) return;

    const navbarHeight = 70;
    const sectionTop =
      section.getBoundingClientRect().top + window.scrollY;

    window.scrollTo({
      top: Math.max(0, sectionTop - navbarHeight),
      behavior: "smooth",
    });
  };

  // Navegación de escritorio y móvil.
  const handleNavigation = (event, to) => {
    closeMenu();

    // Las rutas normales conservan React Router.
    if (!to.startsWith("/#")) {
      return;
    }

    // Si estamos en otra página, dejamos que React Router
    // abra el Home. Home.jsx procesa el hash.
    if (location.pathname !== "/") {
      return;
    }

    // Si ya estamos en el Home, controlamos el desplazamiento.
    event.preventDefault();

    const id = to.substring(2);

    if (location.hash !== to.substring(1)) {
      navigate(to, {
        preventScrollReset: true,
      });
    }

    // Dos frames permiten completar la actualización de
    // React Router antes de calcular la posición definitiva.
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        scrollToSection(id);
      });
    });
  };

  // El logo vuelve al inicio del Home.
  const handleLogoClick = (event) => {
    closeMenu();

    if (location.pathname === "/" && homePath === "/") {
      event.preventDefault();

      if (location.hash) {
        navigate("/", {
          preventScrollReset: true,
        });
      }

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  };

  const goToNewRequest = () => {
    closeMenu();
    navigate("/cliente/nueva-solicitud");
  };

  const handleLogout = () => {
    closeMenu();
    logout();
  };

  const isLinkActive = (to) => {
    if (to.startsWith("/#")) {
      return (
        location.pathname === "/" &&
        location.hash === to.substring(1)
      );
    }

    return location.pathname === to;
  };

  const focusClass =
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF5F15]";

  return (
    <nav
      aria-label="Navegación principal"
      className="sticky top-0 z-50 h-[60px] w-full border-b border-slate-200 bg-white shadow-sm"
    >
      <div className="mx-auto flex h-full max-w-[1160px] items-center justify-between gap-3 px-4 sm:px-6">
        {/* Logo */}
        <Link
          to={homePath}
          onClick={handleLogoClick}
          aria-label="UrbanFix - Inicio"
          className={`shrink-0 text-[24px] font-extrabold tracking-tight ${focusClass}`}
        >
          <span className="text-[#011659]">Urban</span>
          <span className="text-[#FF5F15]">Fix</span>
        </Link>

        {/* Navegación de escritorio */}
        {/* Navegación de escritorio */}
<div
  className={
    isClient && !isPublic
      ? "hidden min-w-0 flex-1 items-center justify-end gap-4 xl:flex"
      : "hidden min-w-0 flex-1 items-center justify-center gap-4 xl:flex"
  }
>
          {links.map((link) => {
            const isActive = isLinkActive(link.to);return (
              <Link
                key={link.to}
                to={link.to}
                onClick={(event) =>
                  handleNavigation(event, link.to)
                }
                aria-current={
                  isActive
                    ? link.to.startsWith("/#")
                      ? "location"
                      : "page"
                    : undefined
                }
                className={`flex h-[60px] items-center whitespace-nowrap border-b-2 px-1 text-sm transition-colors ${focusClass} ${
                  isActive
                    ? "border-[#FF5F15] font-semibold text-[#011659]"
                    : "border-transparent font-medium text-[#011659] hover:border-[#FF5F15] hover:text-[#FF5F15]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        {/* Acciones principales */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {isClient && !isPublic && location.pathname !== "/cliente" && location.pathname !== "/cliente/nueva-solicitud" && (
            <button
              type="button"
              onClick={goToNewRequest}
              className={`hidden min-h-10 items-center justify-center rounded-full bg-[#FF6422] px-4 text-sm font-semibold text-white transition hover:bg-[#E9500C] sm:inline-flex ${focusClass}`}
            >
              + Nueva solicitud
            </button>
          )}

          {isPublic ? (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                to="/login"
                onClick={closeMenu}
                aria-current={
                  location.pathname === "/login"
                    ? "page"
                    : undefined
                }
                className={`inline-flex min-h-10 items-center justify-center rounded-full border border-[#011659] px-4 text-sm font-semibold text-[#011659] transition hover:bg-slate-50 ${focusClass}`}
              >
                Iniciar sesión
              </Link>

              <Link
                to="/register"
                onClick={closeMenu}
                aria-current={
                  location.pathname === "/register"
                    ? "page"
                    : undefined
                }
                className={`inline-flex min-h-10 items-center justify-center rounded-full bg-[#FF5F15] px-4 text-sm font-semibold text-white transition hover:bg-[#E9500C] ${focusClass}`}
              >
                Regístrate
              </Link>
            </div>
          ) : (
            <button
              type="button"
              title={`Cerrar sesión de ${user?.name || "Usuario"}`}
              aria-label={`Cerrar sesión de ${user?.name || "Usuario"}`}
              onClick={handleLogout}
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#A31970] text-sm font-semibold text-white transition hover:bg-[#87135D] ${focusClass}`}
            >
              {initials || "U"}
            </button>
          )}

          {/* Botón del menú móvil y tablet */}
          <button
            type="button"
            aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={menuOpen}
            aria-controls="urbanfix-mobile-menu"
            onClick={() =>
              setMenuOpen((prev) => !prev)
            }
            className={`flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-[#011659] transition hover:bg-slate-50 xl:hidden ${focusClass}`}
          >
            {menuOpen ? (
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                className="h-5 w-5"
              >
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            ) : (
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                className="h-5 w-5"
              >
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Navegación desplegable */}
      <div
        id="urbanfix-mobile-menu"
        className={`absolute left-0 right-0 top-full border-b border-slate-200 bg-white shadow-lg xl:hidden ${
          menuOpen ? "block" : "hidden"
        }`}
      >
        <div className="mx-auto flex max-w-[1160px] flex-col gap-1 px-4 py-4 sm:px-6">
          {links.map((link) => {
            const isActive = isLinkActive(link.to);

            return (
              <Link
                key={link.to}
                to={link.to}
                onClick={(event) =>
                  handleNavigation(event, link.to)
                }
                aria-current={
                  isActive
                    ? link.to.startsWith("/#")
                      ? "location"
                      : "page"
                    : undefined
                }
                className={`rounded-lg px-4 py-3 text-sm transition-colors ${focusClass} ${
                  isActive
                    ? "bg-orange-50 font-semibold text-[#011659]"
                    : "font-medium text-[#011659] hover:bg-slate-50"
                }`}
              >
                {link.label}
              </Link>
            );
          })}

          {isClient && !isPublic && (
            <button
              type="button"
              onClick={goToNewRequest}
              className={`rounded-lg bg-[#FF6422] px-4 py-3 text-left text-sm font-semibold text-white hover:bg-[#E9500C] sm:hidden ${focusClass}`}
            >
              + Nueva solicitud
            </button>
          )}

          {isPublic && (
            <div className="mt-2 flex flex-col gap-2 border-t border-slate-100 pt-3 sm:hidden">
              <Link
                to="/login"
                onClick={closeMenu}
                className={`rounded-full border border-[#011659] px-4 py-3 text-center text-sm font-semibold text-[#011659] ${focusClass}`}
              >
                Iniciar sesión
              </Link>

              <Link
                to="/register"
                onClick={closeMenu}
                className={`rounded-full bg-[#FF5F15] px-4 py-3 text-center text-sm font-semibold text-white ${focusClass}`}
              >
                Regístrate
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
