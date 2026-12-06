import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";
import api from "../../services/api";

const oficios = [
  "Plomería",
  "Electricidad",
  "Gasista",
  "Cerrajería",
  "Carpintería",
  "Pintura",
  "Aire acondicionado",
  "No sé / puede ser más de un oficio",
];

// Se mantienen los códigos actuales hasta validar el contrato del backend.
const profesiones = {
  Plomería: "PLOMERO",
  Electricidad: "ELECTRICISTA",
  Gasista: "GASISTA",
  Cerrajería: "CERRAJERO",
  Carpintería: "CARPINTERO",
  Pintura: "PINTOR",
  "Aire acondicionado": "TECNICO_AIRE_ACONDICIONADO",
};

const horarios = [
  { label: "Mañana (9 a 13 hs)", value: "Mañana (09:00 a 13:00 hs)" },
  { label: "Tarde (13 a 18 hs)", value: "Tarde (13:00 a 18:00 hs)" },
  { label: "Noche (18 a 21 hs)", value: "Noche (18:00 a 21:00 hs)" },
  { label: "Fin de semana", value: "Fin de semana" },
];

const pasos = ["Oficio", "Problema", "Ubicación", "Horario"];

const claseCampo = (invalido) =>
  `mt-2 w-full rounded-lg border bg-white px-3 py-3 text-base text-slate-800 outline-none transition focus:ring-2 ${
    invalido
      ? "border-red-500 focus:border-red-600 focus:ring-red-100"
      : "border-[#9AA9C2] focus:border-[#071B68] focus:ring-blue-100"
  }`;

function mensajeDelBackend(err) {
  const mensaje = err.response?.data?.message;
  if (Array.isArray(mensaje)) return mensaje.join(" ");
  return typeof mensaje === "string" && mensaje.trim()
    ? mensaje
    : "No se pudo publicar la solicitud. Revisá tu conexión e intentá nuevamente.";
}

export default function NuevaSolicitud() {
  const navigate = useNavigate();
  const urlsFotos = useRef(new Set());

  const [paso, setPaso] = useState(1);
  const [oficio, setOficio] = useState("");
  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [fotos, setFotos] = useState([]);
  const [zona, setZona] = useState("");
  const [direccion, setDireccion] = useState("");
  const [horario, setHorario] = useState(horarios[0].value);
  const [publicada, setPublicada] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [errorFotos, setErrorFotos] = useState("");
  const [errores, setErrores] = useState({});

  // Liberar vistas previas de fotos al salir de esta pantalla.
  useEffect(() => {
    const urls = urlsFotos.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  const seleccionarFotos = (event) => {
    const seleccionadas = Array.from(event.target.files || []);
    const disponibles = Math.max(0, 3 - fotos.length);
    const maxBytes = 5 * 1024 * 1024;
    const tipoValido = (archivo) =>
      ["image/jpeg", "image/png"].includes(archivo.type);

    const invalidas = seleccionadas.filter(
      (archivo) => !tipoValido(archivo) || archivo.size > maxBytes
    );
    if (invalidas.length > 0) {
      setErrorFotos("Elegí fotos JPG o PNG de hasta 5 MB cada una.");
      event.target.value = "";
      return;
    }

    const nuevas = seleccionadas.slice(0, disponibles).map((archivo) => {
      const url = URL.createObjectURL(archivo);
      urlsFotos.current.add(url);
      return { archivo, url };
    });

    setFotos((actuales) => [...actuales, ...nuevas].slice(0, 3));
    setErrorFotos(
      seleccionadas.length > disponibles ? "Podés seleccionar hasta 3 fotos." : ""
    );
    event.target.value = "";
  };

  const quitarFoto = (index) => {
    const eliminada = fotos[index];
    if (!eliminada) return;
    URL.revokeObjectURL(eliminada.url);
    urlsFotos.current.delete(eliminada.url);
    setFotos((actuales) => actuales.filter((foto) => foto.url !== eliminada.url));
  };

  const validarPaso = (numero) => {
    const nuevosErrores = {};

    if (numero === 1 && !oficio) {
      nuevosErrores.oficio = "Seleccioná un oficio para continuar.";
    }

    if (numero === 2) {
      if (!titulo.trim()) {
        nuevosErrores.titulo = "Ingresá un título breve del problema.";
      } else if (titulo.trim().length > 60) {
        nuevosErrores.titulo = "El título no puede superar los 60 caracteres.";
      }

      if (descripcion.trim().length < 15) {
        nuevosErrores.descripcion = "Describí el problema con al menos 15 caracteres.";
      } else if (descripcion.length > 500) {
        nuevosErrores.descripcion = "La descripción no puede superar los 500 caracteres.";
      }
    }

    if (numero === 3) {
      if (!zona.trim()) {
        nuevosErrores.zona = "Ingresá la localidad o zona.";
      }

      const direccionLimpia = direccion.trim();
      if (!direccionLimpia) {
        nuevosErrores.direccion = "Ingresá la dirección exacta.";
      } else if (direccionLimpia.length > 200) {
        nuevosErrores.direccion = "La dirección no puede superar los 200 caracteres.";
      }
    }

    return nuevosErrores;
  };

  const siguiente = (event) => {
    event.preventDefault();
    const erroresPaso = validarPaso(paso);
    setErrores(erroresPaso);
    setError("");
    if (Object.keys(erroresPaso).length > 0) return;
    setPaso((actual) => Math.min(actual + 1, 4));
  };

  const anterior = () => {
    setError("");
    setErrores({});
    setPaso((actual) => Math.max(actual - 1, 1));
  };

  const publicar = async (event) => {
    event.preventDefault();
    if (guardando) return;

    // Revisar también los pasos anteriores antes de enviar datos al backend.
    for (const numero of [1, 2, 3]) {
      const erroresPaso = validarPaso(numero);
      if (Object.keys(erroresPaso).length > 0) {
        setPaso(numero);
        setErrores(erroresPaso);
        setError("");
        return;
      }
    }

    setErrores({});
    setError("");
    setGuardando(true);

    try {
      // Mantener el mismo payload que ya utiliza el proyecto.
      const solicitud = {
        title: titulo.trim(),
        description: descripcion.trim(),
        address: direccion.trim(),
      };

      // Si el cliente no conoce el oficio, no enviamos requiredProfession.
      if (profesiones[oficio]) {
        solicitud.requiredProfession = profesiones[oficio];
      }

      await api.post("/service-requests", solicitud);
      setPublicada(true);
    } catch (err) {
      setError(mensajeDelBackend(err));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F9FE]">
      <Navbar />

      <main className="mx-auto max-w-[760px] px-4 pb-16 pt-10 sm:px-5 sm:pt-14">
        <h1 className="text-center text-2xl font-semibold text-[#011659]">
          Nueva solicitud
        </h1>

        {/* Progreso de la solicitud: horizontal como en Figma */}
        <ol
          aria-label="Progreso de la solicitud"
          className="mx-auto mt-6 flex w-full max-w-[640px] items-center justify-between gap-1 sm:gap-2"
        >
          {pasos.map((nombre, index) => {
            const numero = index + 1;
            const completado = paso > numero;
            const actual = paso === numero;

            return (
              <li key={nombre} className="flex min-w-0 items-center gap-1 sm:gap-2">
                {index > 0 && (
                  <span aria-hidden="true" className="mr-1 text-[#011659] sm:mr-2">
                    ›
                  </span>
                )}
                <span
                  aria-current={actual ? "step" : undefined}
                  aria-label={`Paso ${numero}: ${nombre}${completado ? ", completado" : actual ? ", actual" : ""}`}
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${
                    completado || actual
                      ? "border-[#011659] bg-[#011659] text-white"
                      : "border-[#9AA9C2] bg-[#EDF0F5] text-[#8D8D99]"
                  }`}
                >
                  {completado ? "✓" : numero}
                </span>
                <span
                  className={`hidden text-sm font-semibold sm:inline ${
                    completado || actual ? "text-[#011659]" : "text-[#8D8D99]"
                  }`}
                >
                  {nombre}
                </span>
              </li>
            );
          })}
        </ol>

        <form
          noValidate
          onSubmit={paso === 4 ? publicar : siguiente}
          className="mx-auto mt-8 w-full max-w-[640px] rounded-[25px] bg-white p-5 shadow-[0_4px_8px_rgba(15,23,42,0.1)] sm:p-10"
        >
          {/* PASO 1: OFICIO */}
          {paso === 1 && (
            <section aria-labelledby="titulo-oficio">
              <h2 id="titulo-oficio" className="text-[22px] font-semibold text-slate-800">
                ¿Qué tipo de trabajo necesitás?
              </h2>

              <label htmlFor="oficio" className="mt-5 block text-sm font-medium text-slate-800">
                Oficio
              </label>
              <select
                id="oficio"
                value={oficio}
                required
                aria-invalid={Boolean(errores.oficio)}
                aria-describedby={errores.oficio ? "error-oficio" : "ayuda-oficio"}
                onChange={(event) => {
                  setOficio(event.target.value);
                  setErrores((actuales) => ({ ...actuales, oficio: "" }));
                }}
                className={`${claseCampo(errores.oficio)} !rounded-full !px-6`}
              >
                <option value="">Seleccioná un oficio</option>
                {oficios.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
              {errores.oficio && (
                <p id="error-oficio" className="mt-2 text-sm text-red-700">
                  {errores.oficio}
                </p>
              )}
              <p id="ayuda-oficio" className="mt-4 text-xs leading-5 text-slate-600">
                Si no estás seguro, elegí la última opción de la lista.
              </p>
            </section>
          )}

          {/* PASO 2: PROBLEMA — diseño Figma (título, descripción y fotos) */}
          {paso === 2 && (
            <section aria-labelledby="titulo-problema">
              <h2 id="titulo-problema" className="text-[22px] font-semibold text-slate-800">
                Contanos qué pasó
              </h2>

              <label htmlFor="titulo-breve" className="mt-5 block text-sm font-medium text-slate-800">
                Título breve del problema
              </label>
              <input
                id="titulo-breve"
                type="text"
                value={titulo}
                required
                maxLength={60}
                placeholder="Ej: Pérdida de agua bajo la bacha de la cocina"
                aria-invalid={Boolean(errores.titulo)}
                aria-describedby={errores.titulo ? "error-titulo contador-titulo" : "contador-titulo"}
                onChange={(event) => {
                  setTitulo(event.target.value);
                  setErrores((actuales) => ({ ...actuales, titulo: "" }));
                }}
                className={`${claseCampo(errores.titulo)} !rounded-full !px-6`}
              />
              <div id="contador-titulo" className="mt-2 flex items-center justify-between gap-2 text-xs text-[#63738C]">
                <span>Máx. 60 caracteres</span>
                <span aria-live="polite">{titulo.length} / 60</span>
              </div>
              {errores.titulo && (
                <p id="error-titulo" role="alert" className="mt-1 text-sm text-red-700">
                  {errores.titulo}
                </p>
              )}

              <label htmlFor="descripcion" className="mt-6 block text-sm font-medium text-slate-800">
                Describí el problema con el mayor detalle posible para que el profesional llegue preparado
              </label>
              <textarea
                id="descripcion"
                value={descripcion}
                required
                minLength={15}
                maxLength={500}
                rows={4}
                placeholder="Ej: Gotea el flexible de agua fría bajo la bacha de la cocina y filtra agua hacia el mueble..."
                aria-invalid={Boolean(errores.descripcion)}
                aria-describedby={errores.descripcion ? "error-descripcion contador-descripcion" : "contador-descripcion"}
                onChange={(event) => {
                  setDescripcion(event.target.value);
                  setErrores((actuales) => ({ ...actuales, descripcion: "" }));
                }}
                className={`${claseCampo(errores.descripcion)} !rounded-xl resize-y`}
              />
              <div id="contador-descripcion" className="mt-2 flex items-center justify-between gap-2 text-xs text-[#63738C]">
                <span>Mínimo 15 caracteres</span>
                <span aria-live="polite">{descripcion.length} / 500</span>
              </div>
              {errores.descripcion && (
                <p id="error-descripcion" role="alert" className="mt-1 text-sm text-red-700">
                  {errores.descripcion}
                </p>
              )}

              <p className="mt-6 text-sm font-medium text-slate-800">
                Subir fotos (opcional)
              </p>
              <div className="mt-3 flex flex-wrap gap-3">
                {fotos.map((foto, index) => (
                  <div key={foto.url} className="relative">
                    <img
                      src={foto.url}
                      alt={`Vista previa de ${foto.archivo.name}`}
                      className="h-20 w-20 rounded-lg border object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => quitarFoto(index)}
                      aria-label={`Quitar foto ${index + 1}`}
                      className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-red-600 text-base font-bold text-white"
                    >
                      ×
                    </button>
                  </div>
                ))}

                {Array.from({ length: 3 - fotos.length }, (_, index) => (
                  <label
                    key={`espacio-foto-${index}`}
                    className="flex h-20 w-20 cursor-pointer items-center justify-center rounded-lg border border-dashed border-[#9AA9C2] bg-[#F7F9FE] text-3xl text-[#526789] hover:bg-blue-50 focus-within:ring-2 focus-within:ring-[#011659]"
                  >
                    <span aria-hidden="true">+</span>
                    <span className="sr-only">Seleccionar fotos</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png"
                      multiple
                      onChange={seleccionarFotos}
                      aria-label="Seleccionar fotos JPG o PNG"
                      className="sr-only"
                    />
                  </label>
                ))}
              </div>
              <p className="mt-3 text-xs leading-5 text-slate-600">
                Máximo 3 imágenes JPG o PNG (hasta 5 MB cada una).
              </p>
              {errorFotos && (
                <p role="alert" className="mt-1 text-sm text-red-700">{errorFotos}</p>
              )}
              <p className="mt-2 text-xs leading-5 text-slate-600">
                Las fotos se muestran como vista previa; todavía no se envían al servidor.
              </p>
            </section>
          )}

          {/* PASO 3: UBICACIÓN */}
          {paso === 3 && (
            <section aria-labelledby="titulo-ubicacion">
              <h2 id="titulo-ubicacion" className="text-[22px] font-semibold text-slate-800">
                ¿Dónde es el trabajo?
              </h2>

              <label htmlFor="zona" className="mt-5 block text-sm font-medium text-slate-800">
                Localidad / Barrio
              </label>
              <input
                id="zona"
                value={zona}
                required
                placeholder="Buscá tu barrio o localidad (ej. Palermo, CABA)"
                aria-invalid={Boolean(errores.zona)}
                aria-describedby={errores.zona ? "error-zona" : undefined}
                onChange={(event) => {
                  setZona(event.target.value);
                  setErrores((actuales) => ({ ...actuales, zona: "" }));
                }}
                className={`${claseCampo(errores.zona)} !rounded-full !px-6`}
              />
              {errores.zona && (
                <p id="error-zona" className="mt-2 text-sm text-red-700">{errores.zona}</p>
              )}

              <label htmlFor="direccion" className="mt-5 block text-sm font-medium text-slate-800">
                Dirección exacta
              </label>
              <input
                id="direccion"
                value={direccion}
                required
                placeholder="Ej.: Av. Caseros 1973"
                aria-invalid={Boolean(errores.direccion)}
                aria-describedby={errores.direccion ? "error-direccion" : "ayuda-direccion"}
                onChange={(event) => {
                  setDireccion(event.target.value);
                  setErrores((actuales) => ({ ...actuales, direccion: "" }));
                }}
                className={`${claseCampo(errores.direccion)} !rounded-full !px-6`}
              />
              {errores.direccion && (
                <p id="error-direccion" className="mt-2 text-sm text-red-700">
                  {errores.direccion}
                </p>
              )}
              <p id="ayuda-direccion" className="mt-4 text-xs leading-5 text-slate-600">
                La dirección se envía al servidor para gestionar la solicitud.
              </p>
            </section>
          )}

          {/* PASO 4: HORARIO Y RESUMEN */}
          {paso === 4 && (
            <section aria-labelledby="titulo-horario">
              <h2 id="titulo-horario" className="text-[22px] font-semibold text-slate-800">
                ¿Cuándo te viene bien?
              </h2>
              <p className="mt-4 text-sm text-slate-700">
                Seleccioná la franja horaria para la visita
              </p>

              <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Franja horaria preferida">
                {horarios.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setHorario(item.value)}
                    aria-pressed={horario === item.value}
                    className={`rounded-full border px-3 py-2 text-xs font-medium whitespace-nowrap transition ${
                      horario === item.value
                        ? "border-[#071B68] bg-[#071B68] text-white"
                        : "border-[#9AA9C2] text-[#536B9A] hover:bg-slate-50"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {/* Resumen de la solicitud según Figma. */}
              <div className="mt-5 overflow-hidden rounded-xl border border-[#9AA9C2] bg-[#F7F8FC] text-sm text-slate-700">
                <h3 className="border-b border-[#D6DFEE] px-4 py-3 font-semibold text-[#011659]">
                  Resumen de tu solicitud
                </h3>
                <dl className="divide-y divide-[#D6DFEE]">
                  {[
                    ["Oficio", oficio],
                    ["Problema", titulo],
                    ["Ubicación", `${zona} - ${direccion}`],
                    ["Presupuesto", "A convenir en la visita"],
                    ["Horario", horario],
                  ].map(([etiqueta, valor]) => (
                    <div
                      key={etiqueta}
                      className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-[120px_minmax(0,1fr)] sm:gap-3"
                    >
                      <dt className="font-medium text-[#011659]">{etiqueta}:</dt>
                      <dd className="min-w-0 break-words sm:text-right">{valor}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <p className="mt-3 break-words text-sm text-slate-700">
                <strong>Descripción:</strong> {descripcion}
              </p>
              <p className="mt-2 text-xs text-slate-600">
                Fotos seleccionadas (sin enviar): {fotos.length}
              </p>
              <p className="mt-3 text-xs leading-5 text-slate-600">
                En esta versión, la localidad, la franja horaria y las fotos se muestran
                como referencia, pero no se envían por separado al backend. Sí se envían el
                título, la descripción, la dirección y, cuando corresponde, el oficio.
              </p>
            </section>
          )}

          {error && (
            <p role="alert" className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          {/* BOTONES */}
          <div className={`mt-6 flex flex-wrap gap-3 ${paso > 1 ? "justify-between" : "justify-end"}`}>
            {paso > 1 && (
              <button
                type="button"
                onClick={anterior}
                disabled={guardando}
                className="rounded-full border border-[#071B68] px-5 py-3 text-sm font-semibold text-[#071B68] hover:bg-slate-50 disabled:opacity-60"
              >
                Atrás
              </button>
            )}

            {paso < 4 ? (
              <button
                type="submit"
                className="rounded-full bg-[#FF6422] px-5 py-3 text-sm font-semibold text-white hover:bg-[#e9500c]"
              >
                Siguiente
              </button>
            ) : (
              <button
                type="submit"
                disabled={guardando}
                aria-busy={guardando}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#FF6422] px-5 py-3 text-sm font-semibold text-white hover:bg-[#e9500c] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {guardando && (
                  <span
                    aria-hidden="true"
                    className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
                  />
                )}
                {guardando ? "Publicando..." : "Confirmar y publicar"}
              </button>
            )}
          </div>
        </form>
      </main>

      {/* MODAL DE ÉXITO */}
      {publicada && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-exito"
            className="max-h-[calc(100dvh-2rem)] w-full max-w-[380px] overflow-y-auto rounded-2xl bg-white px-5 py-7 text-center shadow-xl"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border-[4px] border-[#10B969] text-3xl font-bold text-[#10B969]">
              ✓
            </div>
            <h2 id="titulo-exito" className="mt-5 text-lg font-bold text-slate-800">
              ¡Solicitud publicada con éxito!
            </h2>
            <p className="mx-auto mt-3 max-w-[310px] text-sm leading-6 text-slate-600">
              Tu solicitud se registró correctamente.
              Podés consultar su estado y seguimiento desde
              «Mis solicitudes».
            </p>
            <button
              type="button"
              onClick={() => navigate("/cliente")}
              className="mt-5 w-full rounded-full bg-[#071B68] px-4 py-3 text-sm font-semibold text-white hover:bg-[#0b267e]"
            >
              Ir a Mis Solicitudes
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
