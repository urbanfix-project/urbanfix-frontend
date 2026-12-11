import { useCallback, useEffect, useState } from "react";
import Navbar from "../../components/Navbar";
import {
  getAssignedServiceRequests,
  startServiceRequest,
  completeServiceRequest,
  rejectServiceRequest,
} from "../../services/serviceRequestService";

const nombresOficio = {
  ELECTRICISTA: "Electricidad",
  PLOMERO: "Plomería",
  GASISTA: "Gas",
  TECNICO_AC: "Refrigeración",
  CERRAJERO: "Cerrajería",
  ALBANIL: "Albañilería",
};

const estadoTexto = {
  ACEPTADA: "Aceptado",
  EN_PROGRESO: "En progreso",
  COMPLETADA: "Completado",
  CANCELADA: "Cancelado",
  RECHAZADA: "Rechazado",
};

const estiloEstado = {
  ACEPTADA: "border-emerald-300 bg-emerald-100 text-emerald-800",
  EN_PROGRESO: "border-blue-300 bg-blue-100 text-blue-800",
  COMPLETADA: "border-teal-300 bg-teal-100 text-teal-800",
  CANCELADA: "border-red-300 bg-red-100 text-red-800",
  RECHAZADA: "border-red-300 bg-red-100 text-red-800",
};

const grupos = [
  { id: "activos", nombre: "En curso", estados: ["ACEPTADA", "EN_PROGRESO"] },
  { id: "completados", nombre: "Completados", estados: ["COMPLETADA"] },
  { id: "cancelados", nombre: "Cancelados", estados: ["CANCELADA"] },
];

const fechaEnArgentina = (valor) => {
  if (!valor || Number.isNaN(new Date(valor).getTime())) return "Sin fecha";
  return new Date(valor).toLocaleDateString("es-AR");
};

const mensajeDeError = (error, respaldo) => {
  const mensaje = error?.response?.data?.message;
  if (typeof mensaje === "string" && mensaje.trim()) return mensaje;
  if (Array.isArray(mensaje)) return mensaje.join(", ");
  if (error?.response?.status === 404) {
    return "El endpoint de trabajos asignados todavía no está disponible en este backend. " +
      "Se necesita desplegar la integración de URBAN-74.";
  }
  return respaldo;
};

export default function TecnicoWork() {
  const [trabajos, setTrabajos] = useState([]);
  const [grupo, setGrupo] = useState("activos");
  const [cargando, setCargando] = useState(true);
  const [idEnProceso, setIdEnProceso] = useState(null);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [confirmacion, setConfirmacion] = useState(null);

  const cargarTrabajos = useCallback(async () => {
    setCargando(true);
    setError("");
    try {
      const respuesta = await getAssignedServiceRequests();
      if (!Array.isArray(respuesta?.data)) {
        throw new Error("Formato inesperado del backend");
      }
      setTrabajos(respuesta.data);
    } catch (err) {
      setTrabajos([]);
      setError(mensajeDeError(err, "No se pudieron cargar los trabajos asignados."));
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    void cargarTrabajos();
  }, [cargarTrabajos]);

  const trabajosVisibles = trabajos.filter((item) =>
    grupos.find((g) => g.id === grupo)?.estados.includes(item.status)
  );

  async function confirmarAccion() {
    if (!confirmacion || idEnProceso !== null) return;
    const { accion, trabajo } = confirmacion;
    setIdEnProceso(trabajo.id);
    setError("");
    setMensaje("");
    try {
      if (accion === "iniciar") await startServiceRequest(trabajo.id);
      if (accion === "completar") await completeServiceRequest(trabajo.id);
      if (accion === "rechazar") await rejectServiceRequest(trabajo.id);
      setConfirmacion(null);
      setMensaje(
        accion === "iniciar" ? "El trabajo está ahora en progreso." :
        accion === "completar" ? "El trabajo se completó correctamente." :
        "La solicitud se rechazó y ya no está asignada a tu usuario."
      );
      if (accion === "completar") setGrupo("completados");
      await cargarTrabajos();
    } catch (err) {
      setConfirmacion(null);
      setError(mensajeDeError(err, "No se pudo actualizar el trabajo."));
    } finally {
      setIdEnProceso(null);
    }
  }

  const acciones = {
    iniciar: { titulo: "¿Iniciar este trabajo?", texto: "La solicitud pasará al estado En progreso.", boton: "Sí, iniciar trabajo" },
    completar: { titulo: "¿Marcar como completado?", texto: "Confirmá únicamente si el servicio ya terminó. El estado se guardará en el backend.", boton: "Sí, completar trabajo" },
    rechazar: { titulo: "¿Rechazar este trabajo?", texto: "Dejará de estar asignado a tu usuario. Esta operación se registra en el servidor.", boton: "Sí, rechazar trabajo" },
  };

  return (
    <div className="min-h-screen bg-[#F4F7FD]">
      <Navbar />
      <main className="mx-auto max-w-[1160px] px-5 py-10 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-[#011659]">Mis Trabajos</h1>
            <p className="mt-1 text-sm text-slate-600">Trabajos reales asignados a tu cuenta.</p>
          </div>
          <button
            type="button"
            disabled={cargando || idEnProceso !== null}
            onClick={() => { setMensaje(""); void cargarTrabajos(); }}
            className="rounded-full border border-[#011659] bg-white px-5 py-2 text-sm font-semibold text-[#011659] disabled:opacity-50"
          >
            {cargando ? "Actualizando..." : "Actualizar"}
          </button>
        </div>

        <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Filtrar mis trabajos">
          {grupos.map((opcion) => {
            const total = trabajos.filter((item) => opcion.estados.includes(item.status)).length;
            return (
              <button
                key={opcion.id}
                type="button"
                aria-pressed={grupo === opcion.id}
                onClick={() => setGrupo(opcion.id)}
                className={`rounded-full border border-[#011659] px-4 py-2 text-xs font-medium ${grupo === opcion.id ? "bg-[#071B68] text-white" : "bg-white text-[#011659] hover:bg-blue-50"}`}
              >
                {opcion.nombre} ({total})
              </button>
            );
          })}
        </div>

        {mensaje && <p role="status" className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">{mensaje}</p>}
        {error && <p role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</p>}

        {cargando ? (
          <p role="status" className="rounded-2xl bg-white p-10 text-center text-sm text-[#011659]">Cargando trabajos asignados...</p>
        ) : !error && trabajosVisibles.length === 0 ? (
          <p className="rounded-2xl bg-white p-10 text-center text-sm text-slate-600">No tenés trabajos en esta categoría.</p>
        ) : !error && (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {trabajosVisibles.map((trabajo) => (
              <article key={trabajo.id} className="flex min-w-0 flex-col rounded-2xl bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full border border-[#011659]/40 bg-blue-50 px-3 py-1 text-xs font-medium text-[#011659]">
                    {nombresOficio[trabajo.requiredProfession] || trabajo.requiredProfession || "Sin oficio"}
                  </span>
                  <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${estiloEstado[trabajo.status] || "border-slate-300 bg-slate-100 text-slate-700"}`}>
                    {estadoTexto[trabajo.status] || trabajo.status || "Sin estado"}
                  </span>
                </div>
                <h2 className="break-words text-lg font-semibold text-[#011659]">{trabajo.title || "Solicitud sin título"}</h2>
                <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">{trabajo.description || "Sin descripción"}</p>
                <div className="mt-5 space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-[#011659]">
                  <p><strong>Cliente:</strong> {trabajo.client?.name || "Sin nombre informado"}</p>
                  {trabajo.client?.phone && <p><strong>Contacto:</strong> {trabajo.client.phone}</p>}
                  <p className="break-words"><strong>Dirección:</strong> {trabajo.address || "Sin dirección informada"}</p>
                  <p><strong>Publicado:</strong> {fechaEnArgentina(trabajo.createdAt)}</p>
                  <p className="break-all text-xs text-slate-500"><strong>ID:</strong> {trabajo.id}</p>
                </div>
                {(trabajo.status === "ACEPTADA" || trabajo.status === "EN_PROGRESO") && (
                  <div className="mt-5 flex flex-wrap justify-end gap-2">
                    {trabajo.status === "ACEPTADA" && (
                      <>
                        <button type="button" disabled={idEnProceso !== null} onClick={() => setConfirmacion({ accion: "rechazar", trabajo })} className="rounded-full border border-red-300 px-4 py-2 text-xs font-semibold text-red-800 disabled:opacity-50">Rechazar trabajo</button>
                        <button type="button" disabled={idEnProceso !== null} onClick={() => setConfirmacion({ accion: "iniciar", trabajo })} className="rounded-full border border-[#011659] px-4 py-2 text-xs font-semibold text-[#011659] disabled:opacity-50">Iniciar trabajo</button>
                      </>
                    )}
                    <button type="button" disabled={idEnProceso !== null} onClick={() => setConfirmacion({ accion: "completar", trabajo })} className="rounded-full bg-[#FF6422] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50">Marcar como completado</button>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </main>

      {confirmacion && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/40 p-4">
          <section role="dialog" aria-modal="true" aria-labelledby="modal-trabajo-titulo" className="w-full max-w-[420px] rounded-2xl bg-white p-7 text-center shadow-2xl">
            <h2 id="modal-trabajo-titulo" className="text-lg font-bold text-[#011659]">{acciones[confirmacion.accion].titulo}</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">{acciones[confirmacion.accion].texto}</p>
            <p className="mt-2 break-words text-sm font-semibold text-[#011659]">{confirmacion.trabajo.title}</p>
            <div className="mt-6 flex flex-col gap-3">
              <button type="button" disabled={idEnProceso !== null} onClick={() => void confirmarAccion()} className="rounded-full bg-[#071B68] px-5 py-3 text-sm font-semibold text-white disabled:opacity-60">
                {idEnProceso !== null ? "Guardando..." : acciones[confirmacion.accion].boton}
              </button>
              <button type="button" disabled={idEnProceso !== null} onClick={() => setConfirmacion(null)} className="rounded-full border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-600 disabled:opacity-60">Volver</button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
