
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../../components/Navbar";
import api from "../../services/api";
import ilustracionSinSolicitudes from "../../assets/estado-vacio-solicitudes.svg";

// La instancia api ya incluye /api y el token de sesión.
const ENDPOINT = "/service-requests/mine";

const estilosEstado = {
  Pendiente: "border-orange-400 text-orange-700 bg-orange-50",
  Aceptado: "border-emerald-500 text-emerald-700 bg-emerald-50",
  "En progreso": "border-blue-400 text-blue-700 bg-blue-50",
  Completado: "border-sky-400 text-sky-700 bg-sky-50",
  Cancelado: "border-red-400 text-red-700 bg-red-50",
  Rechazado: "border-rose-400 text-rose-700 bg-rose-50",
};


const nombresOficio = {
  ELECTRICISTA: "Electricidad",
  ELECTRICIDAD: "Electricidad",
  PLOMERO: "Plomería",
  PLOMERIA: "Plomería",
  GASISTA: "Gasista",
  TECNICO_AC: "Aire acondicionado",
  CERRAJERO: "Cerrajería",
  CERRAJERIA: "Cerrajería",
  ALBANIL: "Albañilería",
};

function obtenerOficio(valor) {
  if (!valor) return null;
  const nombre = typeof valor === "string"
    ? valor
    : valor.name ?? valor.nombre ?? valor.code ?? valor.codigo ?? null;
  if (!nombre || typeof nombre !== "string") return null;
  const clave = nombre.trim().toUpperCase().replaceAll(" ", "_");
  return nombresOficio[clave] ?? nombre.trim();
}

function obtenerEstado(valor) {
  const estado = String(valor ?? "").trim().toUpperCase();

  const equivalencias = {
    PENDIENTE: "Pendiente",
    PENDING: "Pendiente",
    ACEPTADA: "Aceptado",
    ACEPTADO: "Aceptado",
    ACCEPTED: "Aceptado",
    EN_PROGRESO: "En progreso",
    EN_CURSO: "En progreso",
    IN_PROGRESS: "En progreso",
    COMPLETADA: "Completado",
    COMPLETADO: "Completado",
    COMPLETED: "Completado",
    CANCELADA: "Cancelado",
    CANCELADO: "Cancelado",
    CANCELLED: "Cancelado",
    CANCELED: "Cancelado",
    RECHAZADA: "Rechazado",
    RECHAZADO: "Rechazado",
    REJECTED: "Rechazado",
  };

  return equivalencias[estado] || (estado || "Sin estado");
}

function formatearFecha(valor) {
  if (!valor) return "Sin fecha";

  const fecha = new Date(valor);

  if (Number.isNaN(fecha.getTime())) {
    return "Sin fecha";
  }

  return fecha.toLocaleDateString("es-AR");
}

// Admite listas simples y respuestas paginadas.
function extraerSolicitudes(datos) {
  if (Array.isArray(datos)) return datos;

  if (!datos || typeof datos !== "object") {
    throw new Error(
      "El servidor devolvió un formato de solicitudes no reconocido."
    );
  }

  const opciones = [
    datos.content,
    datos.serviceRequests,
    datos.solicitudes,
    datos.requests,
    datos.items,
    datos.results,
    datos.data,
  ];

  const lista = opciones.find(Array.isArray);

  if (lista) return lista;

  if (datos.data && typeof datos.data === "object") {
    return extraerSolicitudes(datos.data);
  }

  throw new Error(
    "El servidor devolvió un formato de solicitudes no reconocido."
  );
}

function adaptarSolicitud(item, indice) {
  const id = item.id ?? item.serviceRequestId ?? item.solicitudId;

  return {
    id,
    clave: id ?? `sin-id-${indice}`,
    publicado: formatearFecha(
      item.createdAt ??
        item.fechaCreacion ??
        item.created_at ??
        item.fecha
    ),
    estado: obtenerEstado(item.status ?? item.estado),
    titulo: item.title ?? item.titulo ?? "Solicitud sin título",
    descripcion:
      item.description ?? item.descripcion ?? "Sin descripción",
    ubicacion:
      item.locality ??
      item.city ??
      item.zone ??
      item.zona ??
      item.address ??
      item.direccion ??
      null,
    direccion: item.address ?? item.direccion ?? null,
    oficio: obtenerOficio(
      item.requiredProfession ??
        item.required_profession ??
        item.profession ??
        item.oficio
    ),
    horario:
      item.preferredSchedule ??
      item.schedule ??
      item.horario ??
      null,
    presupuesto: item.budget ?? item.presupuesto ?? null,
  };
}

function mensajeDeError(err) {
  const mensaje = err?.response?.data?.message;

  if (Array.isArray(mensaje)) {
    return mensaje.join(". ");
  }

  if (typeof mensaje === "string" && mensaje.trim()) {
    return mensaje;
  }

  if (err?.response?.status === 403) {
    return "No tenés permisos para consultar estas solicitudes.";
  }

  return (
    "No se pudieron cargar tus solicitudes. " +
    "Revisá la conexión e intentá nuevamente."
  );
}

export default function ClienteHome() {
  const [solicitudes, setSolicitudes] = useState([]);
  const [filtro, setFiltro] = useState("Todas");
  const [seleccionada, setSeleccionada] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [recarga, setRecarga] = useState(0);

  useEffect(() => {
    let activo = true;

    async function cargar() {
      setCargando(true);
      setError("");

      try {
        const respuesta = await api.get(ENDPOINT);
        const registros = extraerSolicitudes(respuesta.data);

        if (activo) {
          setSolicitudes(registros.map(adaptarSolicitud));
        }
      } catch (err) {
        if (activo) {
          setSolicitudes([]);
          setError(mensajeDeError(err));
        }
      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    }

    void cargar();

    return () => {
      activo = false;
    };
  }, [recarga]);

  // Filtros visibles según Figma; "Todas" conserva todos los estados de la API.
  const opcionesFiltro = ["Todas", "Pendientes", "Aceptados", "Cancelados"];
  const solicitudesFiltradas = solicitudes.filter((item) => {
    if (filtro === "Pendientes") return item.estado === "Pendiente";
    if (filtro === "Aceptados") return item.estado === "Aceptado";
    if (filtro === "Cancelados") return item.estado === "Cancelado";
    return true;
  });

  return (
    <div className="min-h-screen bg-[#FAFBFF]">
      <Navbar />

      <main className="mx-auto w-full max-w-[1064px] px-4 pb-12 pt-10 sm:px-6 md:pt-[104px] lg:px-0">
        {/* Encabezado principal: Figma Dashboard Cliente - Desktop */}
        <div className="mb-9 flex flex-wrap items-center justify-between gap-5">
          <h1 className="text-[32px] font-bold leading-tight text-[#011659]">
            Mis solicitudes
          </h1>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={cargando}
              aria-busy={cargando}
              onClick={() => setRecarga((actual) => actual + 1)}
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-[#011659] bg-white px-5 text-sm font-semibold text-[#011659] transition hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#011659] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {cargando ? "Actualizando..." : "Actualizar"}
            </button>

            <Link
              to="/cliente/nueva-solicitud"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#FF5F15] px-6 text-base font-semibold text-white transition hover:bg-[#EB500D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF5F15]"
            >
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M12 5v14M5 12h14" />
              </svg>
              Nueva solicitud
            </Link>
          </div>
        </div>

        {/* Chips de filtro como en Figma */}
        <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Filtrar solicitudes">
          {opcionesFiltro.map((opcion) => {
            const activo = filtro === opcion;
            return (
              <button
                key={opcion}
                type="button"
                aria-pressed={activo}
                onClick={() => setFiltro(opcion)}
                className={`min-h-8 rounded-full border px-4 py-1 text-xs transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#011659] ${
                  activo
                    ? "border-[#011659] bg-[#EAF0FF] font-semibold text-[#011659]"
                    : "border-[#8190AE] bg-transparent font-medium text-[#536789] hover:bg-[#EFF3FE]"
                }`}
              >
                {opcion}
              </button>
            );
          })}
        </div>

        {/* Estado de carga */}
        {cargando && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center justify-center gap-3 rounded-2xl border border-slate-100 bg-white p-8 text-base text-[#011659] shadow-sm"
          >
            <span
              aria-hidden="true"
              className="h-6 w-6 animate-spin rounded-full border-[3px] border-blue-100 border-t-[#011659]"
            />

            Cargando tus solicitudes...
          </div>
        )}

        {/* Error */}
        {!cargando && error && (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 p-5 text-base text-red-700"
          >
            {error}
          </div>
        )}

        {/* Sin solicitudes */}
        {/* Estado sin solicitudes según Figma */}
{!cargando &&
  !error &&
  solicitudesFiltradas.length === 0 && (
    solicitudes.length === 0 ? (
     <div className="flex flex-col items-center px-4 py-8 sm:py-12">
  {/* Recortamos los textos incorporados al SVG */}
  <div className="aspect-[722/380] w-full max-w-[500px] overflow-hidden">
    <img
      src={ilustracionSinSolicitudes}
      alt=""
      aria-hidden="true"
      className="block h-auto w-full"
    />
  </div>

  <h2 className="mt-3 text-center text-lg font-bold text-[#011659] sm:text-xl">
    No tenés solicitudes activas
  </h2>

  <p className="mt-2 max-w-[330px] text-center text-sm leading-6 text-[#63738C]">
    Publicá una solicitud y encontrá un profesional que te ayude
    a resolver tu problema.
  </p>
</div>
      ) : (
      <div className="rounded-2xl border border-slate-100 bg-white p-8 text-center shadow-sm sm:p-10">
        <p className="text-base leading-6 text-slate-600">
          No hay solicitudes en esta categoría.
        </p>
      </div>
    )
  )}
      {/* Solicitudes del backend: tarjetas 2 columnas / Figma */}
        {!cargando && !error && solicitudesFiltradas.length > 0 && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {solicitudesFiltradas.map((solicitud) => (
              <article
                key={solicitud.clave}
                className="flex min-h-[353px] min-w-0 flex-col rounded-[22px] bg-white p-5 shadow-[0_4px_18px_rgba(12,28,63,0.09)] sm:p-8"
              >
                <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-[#333333]">
                    Publicado: {solicitud.publicado}
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    {solicitud.oficio && (
                      <span className="inline-flex items-center rounded-full border border-[#011659] bg-[#EDF2FF] px-2.5 py-1 text-xs font-medium text-[#011659]">
                        {solicitud.oficio}
                      </span>
                    )}
                    <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${
                      estilosEstado[solicitud.estado] ||
                      "border-slate-300 bg-slate-50 text-slate-700"
                    }`}>
                      {solicitud.estado}
                    </span>
                  </div>
                </div>

                <h2 className="break-words text-lg font-semibold leading-6 text-[#101828]">
                  {solicitud.titulo}
                </h2>
                <p className="mt-2 line-clamp-4 break-words text-[15px] leading-5 text-[#36383C]">
                  {solicitud.descripcion}
                </p>

                <div className="mt-auto pt-6">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs leading-5 text-[#647899]">
                    {solicitud.ubicacion && (
                      <span className="inline-flex min-w-0 items-center gap-1.5 break-words">
                        <svg aria-hidden="true" className="shrink-0" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
                          <circle cx="12" cy="10" r="2.5" />
                        </svg>
                        {solicitud.ubicacion}
                      </span>
                    )}
                    {solicitud.horario && (
                      <span className="inline-flex min-w-0 items-center gap-1.5 break-words">
                        <svg aria-hidden="true" className="shrink-0" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="3" y="5" width="18" height="16" rx="2" />
                          <path d="M7 3v4M17 3v4M3 10h18M12 13v4l3 2" />
                        </svg>
                        {solicitud.horario}
                      </span>
                    )}
                    {solicitud.presupuesto != null && (
                      <span className="inline-flex min-w-0 items-center gap-1.5 break-words">
                        <svg aria-hidden="true" className="shrink-0" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                          <circle cx="12" cy="12" r="9" />
                          <path d="M15 9c-.6-1-2-1.5-3-1.5-1.8 0-3 1-3 2.4 0 3.1 6 1.3 6 4.3 0 1.5-1.3 2.3-3 2.3-1.4 0-2.5-.5-3.2-1.5M12 5v14" />
                        </svg>
                        {solicitud.presupuesto}
                      </span>
                    )}
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                    {/* No simula cancelación: falta confirmar endpoint del backend. */}
                    <span title="La cancelación todavía no está integrada en este panel.">
                      <button
                        type="button"
                        disabled
                        className="inline-flex min-h-12 items-center justify-center rounded-full border border-[#011659] bg-white px-5 text-sm font-semibold text-[#011659] opacity-60 disabled:cursor-not-allowed"
                      >
                        Cancelar solicitud
                      </button>
                    </span>
                    <button
                      type="button"
                      onClick={() => setSeleccionada(solicitud)}
                      className="ml-auto inline-flex min-h-12 items-center justify-center rounded-full bg-[#FF6422] px-5 text-base font-semibold text-white transition hover:bg-[#E9500C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6422]"
                    >
                      Ver detalles
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      {/* Modal de detalles */}
      {seleccionada && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="cliente-detalle-titulo"
            className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white px-5 py-6 shadow-2xl sm:px-7"
          >
            <h2
              id="cliente-detalle-titulo"
              className="text-center text-xl font-bold text-[#011659]"
            >
              Detalles de la solicitud
            </h2>

            <div className="mt-6 space-y-3 break-words text-base leading-6 text-gray-700">
              <h3 className="text-[22px] font-semibold leading-7 text-[#011659]">
                {seleccionada.titulo}
              </h3>

              <p className="whitespace-pre-wrap">
                {seleccionada.descripcion}
              </p>

              <p>
                <strong>Estado:</strong> {seleccionada.estado}
              </p>

              {seleccionada.id != null && (
                <p className="break-all">
                  <strong>ID:</strong> {seleccionada.id}
                </p>
              )}

              {seleccionada.ubicacion && (
                <p>
                  <strong>Ubicación:</strong>{" "}
                  {seleccionada.ubicacion}
                </p>
              )}

              {seleccionada.direccion &&
                seleccionada.direccion !==
                  seleccionada.ubicacion && (
                  <p>
                    <strong>Dirección:</strong>{" "}
                    {seleccionada.direccion}
                  </p>
                )}

              {seleccionada.horario && (
                <p>
                  <strong>Horario:</strong>{" "}
                  {seleccionada.horario}
                </p>
              )}

              {seleccionada.presupuesto != null && (
                <p>
                  <strong>Presupuesto:</strong>{" "}
                  {seleccionada.presupuesto}
                </p>
              )}

              <p>
                <strong>Publicado:</strong>{" "}
                {seleccionada.publicado}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setSeleccionada(null)}
              className="mt-7 flex min-h-12 w-full items-center justify-center rounded-full bg-[#071B68] px-5 text-base font-semibold text-white transition hover:bg-blue-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#071B68]"
            >
              Cerrar
            </button>
          </section>
        </div>
      )}
    </div>
  );
}
