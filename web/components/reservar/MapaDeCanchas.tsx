import type { CambioEnLaGrilla } from "@/lib/cambios";
import { formatearPesos } from "@/lib/dinero";
import type { EstadoBloque, HoraDelClub } from "@/lib/tipos";
import { CanchaDesdeArriba } from "./CanchaDesdeArriba";

const TEXTOS: Record<EstadoBloque, string> = {
  libre: "Libre",
  ocupado: "Ocupada",
  mio: "Tu reserva",
  pasado: "Ya pasó",
};

// La cancha que cambió: un destello si se mueve la pantalla, y si la persona pidió menos animaciones, un borde quieto
export const CLASES_RESALTADO = "motion-safe:animate-destello motion-reduce:ring-4 motion-reduce:ring-lime-400";

type Props = {
  hora: HoraDelClub; // la hora que se mira, con el estado de cada cancha
  elegida: string | null; // el id de la cancha elegida
  onElegir: (canchaId: string) => void;
  resaltadas?: Pick<CambioEnLaGrilla, "hora" | "cancha">[]; // lo que otra persona (o el asistente) acaba de cambiar
};

// El club visto desde arriba, a la hora elegida. Se toca una cancha libre para reservarla.
export function MapaDeCanchas({ hora, elegida, onElegir, resaltadas = [] }: Props) {
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-3 sm:gap-x-6 sm:gap-y-5">
      {hora.canchas.map((cancha) => {
        const libre = cancha.estado === "libre";
        const estaElegida = libre && cancha.id === elegida;
        const texto = TEXTOS[cancha.estado];
        const precio = libre ? formatearPesos(hora.precio) : null;
        const cambio = resaltadas.some((r) => r.hora === hora.hora && r.cancha === cancha.nombre);

        return (
          <li key={cancha.id}>
            <button
              type="button"
              disabled={!libre}
              aria-pressed={libre ? estaElegida : undefined}
              // Así un lector de pantalla dice "Cancha 1, Libre, $12.000"
              aria-label={[cancha.nombre, texto, precio].filter(Boolean).join(", ")}
              onClick={() => onElegir(cancha.id)}
              className={`group block w-full rounded-lg text-left focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-white ${
                cambio ? CLASES_RESALTADO : ""
              }`}
            >
              <span className={`block transition-transform ${libre ? "motion-safe:group-hover:-translate-y-1" : ""}`}>
                <CanchaDesdeArriba estado={cancha.estado} elegida={estaElegida} />
              </span>
              <span className="flex flex-wrap justify-between gap-x-2 px-1 pt-1.5 text-sm sm:text-base">
                <span className="font-semibold">{cancha.nombre}</span>
                <span className="tabular-nums">{precio ? `Libre, ${precio}` : texto}</span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
