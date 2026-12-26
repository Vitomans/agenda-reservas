import { useEffect, useRef } from "react";
import { formatearPesos } from "@/lib/dinero";
import type { HoraDelClub } from "@/lib/tipos";
import { CLASES_RESALTADO } from "./MapaDeCanchas";

type Props = {
  horas: HoraDelClub[];
  elegida: string; // el "inicio" de la hora que se mira
  onElegir: (hora: HoraDelClub) => void;
  resaltadas?: string[]; // las horas ("19:00") en que otra persona acaba de reservar o liberar una cancha
};

// Las horas del día. Cada una lleva una rayita por cancha: azul si está libre y gris si no.
// En una página angosta (el celular, o con el chat abierto) es una fila que se desliza de lado, así las canchas
// se ven sin bajar; en una ancha se ven todas. "@3xl" mira el ancho del bloque, no el de la pantalla (ver Reservar.tsx).
export function SelectorDeHora({ horas, elegida, onElegir, resaltadas = [] }: Props) {
  const fila = useRef<HTMLDivElement>(null);

  // La hora elegida queda al medio de la fila. Se mueve solo la fila, no la página.
  useEffect(() => {
    const boton = fila.current?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!fila.current || !boton) return;
    fila.current.scrollLeft = boton.offsetLeft - (fila.current.clientWidth - boton.offsetWidth) / 2;
  }, [elegida]);

  return (
    <div
      ref={fila}
      role="group"
      aria-label="Hora"
      className="relative -mx-4 flex gap-1.5 overflow-x-auto px-4 py-1 [scrollbar-width:none] @3xl:mx-0 @3xl:grid @3xl:grid-cols-5 @3xl:overflow-visible @3xl:px-0"
    >
      {horas.map((hora) => {
        const activa = hora.inicio === elegida;
        const libres = hora.canchas.filter((cancha) => cancha.estado === "libre").length;
        const texto = libres === 0 ? "Lleno" : `${libres} ${libres === 1 ? "cancha libre" : "canchas libres"}`;

        return (
          <button
            key={hora.inicio}
            type="button"
            data-hora={hora.hora}
            aria-pressed={activa}
            // Así un lector de pantalla dice "19:00, 3 canchas libres, $16.000"
            aria-label={[hora.hora, texto, libres > 0 && formatearPesos(hora.precio)].filter(Boolean).join(", ")}
            onClick={() => onElegir(hora)}
            className={`w-16 shrink-0 rounded-xl py-2 font-semibold tabular-nums transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white @3xl:w-auto ${
              activa
                ? "bg-lime-400 text-slate-900"
                : libres > 0
                  ? "bg-white text-emerald-950 hover:bg-lime-100"
                  : "bg-black/20 font-normal text-white/85 hover:bg-black/30"
            } ${resaltadas.includes(hora.hora) ? CLASES_RESALTADO : ""}`}
          >
            {hora.hora}
            <span aria-hidden="true" className="mt-1 flex justify-center gap-0.5">
              {hora.canchas.map((cancha) => (
                <span
                  key={cancha.id}
                  className={`h-1.5 w-2 rounded-[1px] ${cancha.estado === "libre" ? "bg-blue-700" : "bg-slate-400/60"}`}
                />
              ))}
            </span>
          </button>
        );
      })}
    </div>
  );
}
