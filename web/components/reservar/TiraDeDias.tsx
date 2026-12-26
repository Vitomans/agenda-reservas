import { diaLargo, nombreDelDia, numeroDelDia } from "@/lib/fechas";

type Props = {
  dias: string[]; // los 7 días que manda la API; el primero es hoy
  elegido: string;
  onElegir: (dia: string) => void;
};

export function TiraDeDias({ dias, elegido, onElegir }: Props) {
  const hoy = dias[0];

  return (
    <div role="group" aria-label="Día" className="flex gap-1.5">
      {dias.map((dia) => {
        const activo = dia === elegido;
        return (
          <button
            key={dia}
            type="button"
            aria-pressed={activo}
            aria-label={diaLargo(dia)}
            onClick={() => onElegir(dia)}
            // Cada botón parte del ancho de su texto: "Mañana" necesita más que "lun"
            className={`flex flex-auto flex-col items-center rounded-xl px-0.5 py-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
              activo
                ? "bg-white text-emerald-950"
                : "bg-black/15 hover:bg-black/25"
            }`}
          >
            <span className={`text-[11px] font-medium @5xl:text-xs`}>
              {nombreDelDia(dia, hoy)}
            </span>
            <span className="text-lg font-semibold tabular-nums">{numeroDelDia(dia)}</span>
          </button>
        );
      })}
    </div>
  );
}
