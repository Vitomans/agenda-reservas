import type { EstadoBloque, HoraDelClub, Recurso } from "./tipos";

// Una "casilla" es una cancha a una hora, como una casilla del tablero del club.
// Con el club en casillas es fácil saber qué se eligió, si otra persona lo tomó mientras tanto y qué cambió en vivo.
export type Casilla = {
  cancha: Recurso;
  inicio: string;
  fin: string;
  hora: string;
  precio: number;
  estado: EstadoBloque;
};

// Lo que se eligió para reservar: una cancha a una hora
export type Eleccion = { recursoId: string; inicio: string };

// Todo el club: una casilla por cada cancha en cada hora
export function casillasDelClub(horas: HoraDelClub[]): Casilla[] {
  return horas.flatMap(({ canchas, ...hora }) => canchas.map(({ estado, ...cancha }) => ({ ...hora, cancha, estado })));
}

export function buscarCasilla(casillas: Casilla[] | undefined, eleccion: Eleccion | null) {
  if (!eleccion) return undefined;
  return casillas?.find((casilla) => casilla.cancha.id === eleccion.recursoId && casilla.inicio === eleccion.inicio);
}
