import { horaEnElClub } from "./fechas";
import type { Horario, HoraDelClub } from "./tipos";

// Qué mostrar primero, para que la página nunca se abra vacía

// La hora en que más gente quiere jugar: después del trabajo
export const HORA_PREFERIDA = "19:00";

// Si hoy quedan menos de estas horas, la página parte en mañana
const HORAS_MINIMAS = 3;

export function diaInicial(horario: Horario, ahora: Date) {
  const horaActual = Number(horaEnElClub(ahora.toISOString(), horario.zonaHoraria).slice(0, 2));
  const quedanPocas = horario.horaCierre - horaActual <= HORAS_MINIMAS;
  return quedanPocas ? (horario.dias[1] ?? horario.dias[0]) : horario.dias[0];
}

const enNumero = (hora: string) => Number(hora.slice(0, 2));

// La hora con alguna cancha libre más cercana a la que se quiere. Si todas están llenas, la más cercana igual.
export function horaMasCercana(horas: HoraDelClub[], preferida: string): HoraDelClub | undefined {
  const conLibres = horas.filter((hora) => hora.canchas.some((cancha) => cancha.estado === "libre"));
  const distancia = (hora: HoraDelClub) => Math.abs(enNumero(hora.hora) - enNumero(preferida));
  return [...(conLibres.length > 0 ? conLibres : horas)].sort((a, b) => distancia(a) - distancia(b))[0];
}
