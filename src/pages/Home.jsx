
import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/useAuth";

import Navbar from "../components/Navbar";
import OficiosSection from "../components/home/OficiosSection";

import heroFigma from "../assets/home/hero-figma.webp";
import ilustracionPaso1 from "../assets/home/paso-1-ilustracion.svg";
import ilustracionPaso2 from "../assets/home/paso-2-ilustracion.svg";
import ilustracionPaso3 from "../assets/home/paso-3-ilustracion.svg";
import imagenNosotros from "../assets/home/UrbanFix_sobre_nosotros.webp";

const pasos = [
  {
    titulo: "Publicá tu problema",
    descripcion:
      "Contanos qué necesitás reparar, dónde estás y cuándo te viene bien.",
    imagen: ilustracionPaso1,
  },
  {
    titulo: "Un técnico acepta tu solicitud",
    descripcion:
      "Los profesionales disponibles pueden ver tu pedido y decidir si toman el trabajo.",
    imagen: ilustracionPaso2,
  },
  {
    titulo: "Coordiná y resolvé",
    descripcion:
      "Una vez aceptada la solicitud, contactá al técnico para coordinar visita y presupuesto.",
    imagen: ilustracionPaso3,
  },
];

export default function Home() {
  const { user } = useAuth();
  const location = useLocation();

  const role = String(user?.role ?? "").trim().toUpperCase();

  const esCliente = ["CLIENT", "CLIENTE", "CUSTOMER"].includes(role);
  const esTecnico = [
    "TECHNICIAN",
    "TECNICO",
    "TÉCNICO",
  ].includes(role);

  const rutaSolicitar = esCliente
    ? "/cliente/nueva-solicitud"
    : "/login";

  const rutaOfrecer = esTecnico
    ? "/tecnico"
    : "/register";

  // Permite abrir directamente una sección mediante su hash.
  useEffect(() => {
    const id = location.hash.replace(/^#/, "");

    if (!id) return;

    const frame = window.requestAnimationFrame(() => {
      const seccion = document.getElementById(id);

      if (seccion) {
        seccion.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    });

    return () => window.cancelAnimationFrame(frame);
  }, [location.hash, location.key]);

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      <main>
        {/* ============================= */}
        {/* PORTADA PRINCIPAL              */}
        {/* ============================= */}

        <section className="relative isolate overflow-hidden bg-[#F7F9FE]">
          {/* Fondo original de Figma para escritorio */}
          <img
            src={heroFigma}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 hidden h-full w-full object-cover object-center lg:block"
          />

          <div className="mx-auto flex max-w-[1160px] flex-col lg:min-h-[650px] lg:justify-center lg:px-6 lg:py-16">
            {/* Texto de portada */}
            <div className="relative z-10 bg-gradient-to-b from-[#EFF5FF] to-[#F7F9FE] px-5 pb-10 pt-12 sm:px-8 sm:pb-12 sm:pt-16 lg:max-w-[510px] lg:bg-none lg:px-0 lg:py-0">
              <p className="mb-4 text-sm font-bold uppercase tracking-wide text-[#E86B26]">
                Tu hogar en buenas manos
              </p>

              <h1 className="text-[32px] font-extrabold leading-[1.12] tracking-tight text-[#011659] sm:text-5xl sm:leading-tight">
                Publicá lo que necesitás.
                <br />
                Un{" "}
                <span className="text-[#FF6422]">
                  profesional
                </span>{" "}
                se encarga.
              </h1>

              <p className="mt-5 max-w-md text-base leading-7 text-[#334155]">
                Encontrá técnicos confiables para resolver
                reparaciones y mejoras en tu hogar.
              </p>

              <div className="mt-7 flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <Link
                  to={rutaSolicitar}
                  className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#FF6422] px-6 py-3 text-center text-sm font-semibold text-white transition hover:bg-[#E9500C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6422]"
                >
                  Solicitar un servicio
                </Link>

                <Link
                  to={rutaOfrecer}
                  className="inline-flex min-h-12 items-center justify-center rounded-full border border-[#011659] bg-white px-6 py-3 text-center text-sm font-semibold text-[#011659] transition hover:bg-[#EEF5FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#011659]"
                >
                  Ofrecer mis servicios
                </Link>
              </div>
            </div>

            {/* Foto independiente para celulares y tablets */}
            <div className="relative w-full overflow-hidden lg:hidden">
              <img
                src={heroFigma}
                alt="Profesional de UrbanFix instalando una lámpara en un hogar"
                className="h-[260px] w-full object-cover object-[70%_center] sm:h-[360px]"
              />
            </div>
          </div>
        </section>

        {/* ============================= */}
        {/* TODOS LOS OFICIOS             */}
        {/* ============================= */}

        <OficiosSection />

        {/* ============================= */}
        {/* ¿CÓMO FUNCIONA?               */}
        {/* ============================= */}

        <section
          id="como-funciona"
          aria-labelledby="como-funciona-titulo"
          className="scroll-mt-20 bg-white px-5 py-16 sm:px-6 lg:py-20"
        >
          <div className="mx-auto max-w-[1100px]">
            <p className="text-sm font-bold uppercase tracking-wide text-[#E86B26]">
              ¿Cómo funciona?
            </p>

            <h2
              id="como-funciona-titulo"
              className="mt-2 text-2xl font-bold text-[#011659]"
            >
              Tres pasos muy simples
            </h2>

            <div className="mt-12 grid gap-10 md:grid-cols-3 md:gap-6">
              {pasos.map((paso) => (
                <article
                  key={paso.titulo}
                  className="flex flex-col items-center text-center"
                >
                  <div className="flex h-[230px] w-full items-center justify-center sm:h-[270px]">
                    <img
                      src={paso.imagen}
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
                      className="max-h-[230px] max-w-full object-contain sm:max-h-[270px]"
                    />
                  </div>

                  <h3 className="mt-4 max-w-[270px] text-xl font-bold leading-6 text-[#011659]">
                    {paso.titulo}
                  </h3>

                  <p className="mt-4 max-w-[300px] text-base leading-6 text-[#334155]">
                    {paso.descripcion}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ============================= */}
        {/* SOBRE NOSOTROS                */}
        {/* ============================= */}

        <section
          id="nosotros"
          aria-labelledby="nosotros-titulo"
          className="scroll-mt-20 bg-[#FAFBFF] px-5 py-16 sm:px-6 lg:py-20"
        >
          <div className="mx-auto grid max-w-[1100px] items-center gap-10 md:grid-cols-2">
            <img
              src={imagenNosotros}
              alt="Profesional de UrbanFix conversando con una clienta"
              loading="lazy"
              className="w-full rounded-2xl object-cover"
            />

            <div>
              <p className="text-sm font-bold uppercase tracking-wide text-[#E86B26]">
                Sobre nosotros
              </p>

              <h2
                id="nosotros-titulo"
                className="mt-2 text-2xl font-bold text-[#011659]"
              >
                Conectamos personas con soluciones
              </h2>

              <p className="mt-5 text-base leading-7 text-slate-700">
                En UrbanFix creemos que resolver un problema en
                casa debería ser simple.
              </p>

              <p className="mt-4 text-base leading-7 text-slate-700">
                Por eso creamos un espacio que conecta a quienes
                necesitan una reparación con profesionales que
                buscan nuevas oportunidades de trabajo.
              </p>

              <Link
                to="/#como-funciona"
                className="mt-6 inline-flex items-center gap-2 font-semibold text-[#E86B26] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E86B26]"
              >
                Conocé cómo funciona
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
