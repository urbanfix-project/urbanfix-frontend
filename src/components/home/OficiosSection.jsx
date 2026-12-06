
import imgPlomeria from "../../assets/oficios/assets_web/plomeria.webp";
import imgElectricidad from "../../assets/oficios/assets_web/electricidad.webp";
import imgGasista from "../../assets/oficios/assets_web/gasista.webp";
import imgInformatica from "../../assets/oficios/assets_web/informatica.webp";
import imgCerrajeria from "../../assets/oficios/assets_web/cerrajeria.webp";

import iconPlomeria from "../../assets/oficios/iconos/plomeria.svg";
import iconElectricidad from "../../assets/oficios/iconos/electricidad.svg";
import iconGasista from "../../assets/oficios/iconos/gasista.svg";
import iconInformatica from "../../assets/oficios/iconos/informatica.svg";
import iconCerrajeria from "../../assets/oficios/iconos/cerrajeria.svg";

const oficios = [
  {
    nombre: "Plomería",
    imagen: imgPlomeria,
    icono: iconPlomeria,
  },
  {
    nombre: "Electricidad",
    imagen: imgElectricidad,
    icono: iconElectricidad,
  },
  {
    nombre: "Gasista",
    imagen: imgGasista,
    icono: iconGasista,
  },
  {
    nombre: "Informática",
    imagen: imgInformatica,
    icono: iconInformatica,
  },
  {
    nombre: "Cerrajería",
    imagen: imgCerrajeria,
    icono: iconCerrajeria,
  },
];

export default function OficiosSection() {
  return (
    <section
      id="oficios"
      aria-labelledby="oficios-titulo"
      className="bg-[#F3F8FE] px-5 py-16 sm:px-8 lg:py-20"
    >
      <div className="mx-auto max-w-[1100px]">
        {/* Encabezado */}
        <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-bold uppercase tracking-wide text-[#E86B26]">
              Todos los oficios
            </p>

            <h2
              id="oficios-titulo"
              className="text-2xl font-bold text-[#011659] sm:text-[28px]"
            >
              Encontrá el servicio que necesitás
            </h2>
          </div>

          {/* Pendiente de destino aprobado */}
          <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#011659]">
            Ver todos
            <span aria-hidden="true">→</span>
          </span>
        </div>

        {/* Tarjetas */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {oficios.map((oficio) => (
            <article
              key={oficio.nombre}
              className="overflow-hidden rounded-xl bg-white shadow-[0_4px_14px_rgba(17,34,68,0.08)]"
            >
              <div className="relative">
                <img
                  src={oficio.imagen}
                  alt={`Servicio de ${oficio.nombre}`}
                  loading="lazy"
                  className="aspect-[3/2] w-full object-cover"
                />

                <div className="absolute -bottom-5 left-4 flex h-12 w-12 items-center justify-center rounded-xl bg-white shadow-md">
                  <img
                    src={oficio.icono}
                    alt=""
                    aria-hidden="true"
                    className="h-8 w-8 object-contain"
                  />
                </div>
              </div>

              <div className="px-4 pb-5 pt-9">
                <h3 className="mb-3 text-lg font-bold text-[#011659]">
                  {oficio.nombre}
                </h3>

                {/* Sin navegación ficticia hasta confirmar el destino */}
                <span className="inline-flex items-center gap-2 text-sm font-medium text-[#011659]">
                  Ver profesionales
                  <span aria-hidden="true">→</span>
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
