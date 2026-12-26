import Link from "next/link";
import type { Casilla } from "@/lib/casillas";
import { formatearPesos } from "@/lib/dinero";
import { diaLargo, horaEnElClub } from "@/lib/fechas";
import type { HoraDelPronostico } from "@/lib/tipos";
import { Boton } from "../Boton";
import { LineaDelPronostico } from "../Pronostico";

type Props = {
  casilla: Casilla; // la cancha y la hora elegidas (libres)
  dia: string;
  zonaHoraria: string;
  // El tiempo que hará a esa hora, si hay pronóstico
  pronostico?: HoraDelPronostico;
  conSesion: boolean;
  cargando: boolean;
  onReservar: () => void;
  onCancelar: () => void;
};

// La barra para confirmar la reserva. Reservar.tsx la deja pegada abajo de la pantalla, cómoda para el pulgar en el celular.
// Quien no entró puede reservar igual: se crea un jugador invitado en el mismo paso.
export function BarraParaReservar({
  casilla,
  dia,
  zonaHoraria,
  pronostico,
  conSesion,
  cargando,
  onReservar,
  onCancelar,
}: Props) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-900 p-4 text-white shadow-lg">
      <div>
        <p className="text-sm text-slate-300 first-letter:uppercase">
          {casilla.cancha.nombre} · {diaLargo(dia)}
        </p>
        <p className="text-lg font-semibold tabular-nums">
          {casilla.hora} a {horaEnElClub(casilla.fin, zonaHoraria)} · {formatearPesos(casilla.precio)}
        </p>
        {pronostico && (
          <div className="mt-1">
            <LineaDelPronostico pronostico={pronostico} tono="oscuro" />
          </div>
        )}
      </div>

      <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
        <button type="button" onClick={onCancelar} className="rounded-lg px-3 py-2 text-sm text-slate-300 hover:text-white">
          Cancelar
        </button>
        <Boton variante="destacado" cargando={cargando} onClick={onReservar} className="flex-1 sm:flex-none">
          {conSesion ? "Reservar" : "Reservar como invitado"}
        </Boton>
      </div>

      {!conSesion && (
        <p className="w-full text-xs text-slate-400">
          Sin registrarte: se crea un jugador invitado solo para ti. ¿Tienes cuenta?{" "}
          <Link href="/login" className="font-medium text-white underline">
            Inicia sesión
          </Link>
          .
        </p>
      )}
    </div>
  );
}
