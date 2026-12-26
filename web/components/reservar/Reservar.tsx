"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { DURACION_AVISO_MS, useCambiosEnVivo } from "@/lib/cambios";
import { buscarCasilla, casillasDelClub, type Eleccion } from "@/lib/casillas";
import {
  useDisponibilidadDelClub,
  useEntrarComoInvitado,
  useHorario,
  usePronostico,
  useRecursos,
  useReservar,
  useSesion,
} from "@/lib/consultas";
import { ID_DEL_BOTON } from "@/lib/asistente";
import { formatearPesos } from "@/lib/dinero";
import { describirHorario, diaLargo, horaEnPunto } from "@/lib/fechas";
import { diaInicial, HORA_PREFERIDA, horaMasCercana } from "@/lib/horas";
import { useTiempoReal } from "@/lib/tiempoReal";
import type { Reserva, ReservaDelChat } from "@/lib/tipos";
import { Asistente } from "../asistente/Asistente";
import { Aviso, Cargando } from "../Aviso";
import { EnVivo } from "../EnVivo";
import { VistaDelCorreo } from "../VistaDelCorreo";
import { AvisoDeCambios } from "./AvisoDeCambios";
import { BarraParaReservar } from "./BarraParaReservar";
import { Arbol } from "./CanchaDesdeArriba";
import { MapaDeCanchas } from "./MapaDeCanchas";
import { SelectorDeHora } from "./SelectorDeHora";
import { TiraDeDias } from "./TiraDeDias";

// La pantalla principal: el club visto desde arriba. Se elige el día y la hora, se toca una cancha libre y se reserva.
// Se ve sin iniciar sesión. Quien no entró puede reservar igual: se crea un jugador invitado en el mismo paso.
export function Reservar() {
  const { data: usuario = null } = useSesion();
  const horario = useHorario();
  const recursos = useRecursos();
  const reservar = useReservar();
  const entrarComoInvitado = useEntrarComoInvitado();

  const [diaElegido, setDiaElegido] = useState<string | null>(null);
  // La hora que se mira, por ejemplo "19:00". Se guarda con su día: al cambiar de día se busca otra que tenga canchas libres.
  const [horaElegida, setHoraElegida] = useState<{ dia: string; hora: string } | null>(null);
  const [ahora] = useState(() => new Date());
  const [eleccion, setEleccion] = useState<Eleccion | null>(null);
  const [reservaHecha, setReservaHecha] = useState<Reserva | null>(null);
  const [viendoCorreo, setViendoCorreo] = useState(false);
  const [asistenteAbierto, setAsistenteAbierto] = useState(false);
  // Lo último que reservó o canceló el asistente con IA: la cancha destella por unos segundos
  const [delAsistente, setDelAsistente] = useState<ReservaDelChat | null>(null);

  // Si no se eligió nada (o lo elegido ya no está, por ejemplo al cambiar el día a medianoche),
  // se usa hoy, o mañana si a hoy casi no le quedan horas
  const dias = horario.data?.dias ?? [];
  const dia = diaElegido && dias.includes(diaElegido) ? diaElegido : horario.data && diaInicial(horario.data, ahora);

  const delClub = useDisponibilidadDelClub(dia);
  const enVivo = useTiempoReal(recursos.data?.map((r) => r.id) ?? []);
  // El tiempo del día que se mira: se pide al elegir el día, así la barra para reservar lo muestra apenas aparece
  const pronostico = usePronostico(dia);

  // El día se pasa a casillas (una cancha a una hora). useMemo hace que el arreglo cambie
  // solo cuando llegan datos nuevos, que es lo que necesita useCambiosEnVivo para comparar.
  const casillas = useMemo(() => (delClub.data ? casillasDelClub(delClub.data) : undefined), [delClub.data]);

  // Las horas que ya pasaron no se muestran
  const horas = delClub.data?.filter((h) => h.canchas.some((cancha) => cancha.estado !== "pasado")) ?? [];

  // Al llegar los datos de otro día se deja elegida la hora con canchas libres más cercana a la que se miraba.
  // Queda guardada: si después alguien toma la última cancha, la hora no salta sola a otra.
  if (dia && horas.length > 0 && !(horaElegida?.dia === dia && horas.some((h) => h.hora === horaElegida.hora))) {
    const cercana = horaMasCercana(horas, horaElegida?.hora ?? HORA_PREFERIDA);
    if (cercana) setHoraElegida({ dia, hora: cercana.hora });
  }
  const hora = horas.find((h) => h.hora === horaElegida?.hora);

  // Las canchas que otra persona acaba de reservar o liberar ese día
  const cambios = useCambiosEnVivo(casillas, dia ?? "");
  const casillaElegida = buscarCasilla(casillas, eleccion);
  // Lo elegido, solo si sigue libre (alguien podría haberlo tomado mientras tanto)
  const elegidaLibre = casillaElegida?.estado === "libre" ? casillaElegida : undefined;
  // Lo elegido, si otra persona lo reservó mientras se decidía
  const elegidaTomada = casillaElegida?.estado === "ocupado" ? casillaElegida : undefined;

  // Lo que el asistente acaba de reservar o cancelar, si se está mirando ese día: destella como un cambio en vivo
  const resaltadas = [...cambios, ...(delAsistente && delAsistente.fecha === dia ? [delAsistente] : [])];

  // El destello dura lo mismo que el aviso de los cambios en vivo
  useEffect(() => {
    if (!delAsistente) return;
    const temporizador = setTimeout(() => setDelAsistente(null), DURACION_AVISO_MS);
    return () => clearTimeout(temporizador);
  }, [delAsistente]);

  // Cuando la cancha del asistente ya está en la pantalla, si no se ve entera, la página baja hasta ella (una sola vez)
  const mapa = useRef<HTMLElement>(null);
  const yaSeMostro = useRef<ReservaDelChat | null>(null);
  const hayQueMostrar = delAsistente !== null && delAsistente.fecha === dia && delAsistente.hora === hora?.hora;
  useEffect(() => {
    if (!hayQueMostrar || !mapa.current || yaSeMostro.current === delAsistente) return;
    yaSeMostro.current = delAsistente;
    const { top, bottom } = mapa.current.getBoundingClientRect();
    if (top >= 0 && bottom <= window.innerHeight) return;
    const menosMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    mapa.current.scrollIntoView({ block: "center", behavior: menosMovimiento ? "auto" : "smooth" });
  }, [delAsistente, hayQueMostrar]);

  if (horario.isPending || recursos.isPending) {
    return <Cargando />;
  }
  if (horario.isError || recursos.isError) {
    return <Aviso>No se pudieron cargar las canchas. Intenta de nuevo en un momento.</Aviso>;
  }
  if (recursos.data.length === 0 || !dia) {
    return <Aviso>Por ahora no hay canchas disponibles.</Aviso>;
  }

  const { zonaHoraria, tarifa, horaApertura, horaCierre } = horario.data;
  const pronosticoDeLaHora = pronostico.data?.find((h) => h.hora === hora?.hora);
  // De noche, el pasto se oscurece. Lo dice el pronóstico, que sabe a qué hora se pone el sol; sin él, desde las 21:00.
  const deNoche = pronosticoDeLaHora?.deNoche ?? (hora !== undefined && hora.hora >= "21:00");

  // Al cambiar algo se borran la elección y los mensajes anteriores
  function empezarDeNuevo() {
    setEleccion(null);
    setReservaHecha(null);
    reservar.reset();
    entrarComoInvitado.reset();
  }

  // El asistente reservó o canceló algo: la página salta a ese día y a esa hora
  function mostrarLoDelAsistente(reserva: ReservaDelChat) {
    empezarDeNuevo();
    setDiaElegido(reserva.fecha);
    setHoraElegida({ dia: reserva.fecha, hora: reserva.hora });
    setDelAsistente(reserva);
  }

  async function confirmar() {
    if (!elegidaLibre) return;
    if (!usuario) {
      try {
        await entrarComoInvitado.mutateAsync();
      } catch {
        return; // el error se muestra abajo (entrarComoInvitado.error)
      }
    }
    reservar.mutate(
      { recursoId: elegidaLibre.cancha.id, inicio: elegidaLibre.inicio },
      {
        onSuccess: (reserva) => {
          setReservaHecha(reserva);
          setEleccion(null);
        },
      },
    );
  }

  const error = reservar.error ?? entrarComoInvitado.error;

  return (
    <div className="space-y-5" data-de-noche={deNoche || undefined}>
      <AvisoDeCambios cambios={cambios} />

      {/* "@container" mira el ancho de este bloque y no el de la pantalla: con el chat abierto queda más angosto */}
      <div className="@container">
        <div className="grid gap-4 @3xl:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] @3xl:gap-x-6 @5xl:gap-x-12">
          <div className="min-w-0 space-y-4 @3xl:space-y-5">
            <div>
              <h1 className="font-display text-4xl leading-none font-bold text-balance sm:text-5xl">Reserva tu cancha</h1>
              <p className="mt-2 max-w-md text-sm text-white/90 sm:mt-3 sm:text-base">
                {recursos.data.length} canchas al aire libre en Santiago Centro. Elige una hora y toca una cancha libre.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                id={ID_DEL_BOTON}
                type="button"
                onClick={() => setAsistenteAbierto(true)}
                aria-expanded={asistenteAbierto}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-slate-900 px-4 text-sm font-semibold hover:bg-slate-800 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4 fill-lime-400">
                  <path d="M3 4.5A2.5 2.5 0 0 1 5.5 2h9A2.5 2.5 0 0 1 17 4.5v7a2.5 2.5 0 0 1-2.5 2.5H9l-4 3.5V14h0a2 2 0 0 1-2-2V4.5Z" />
                </svg>
                Pregúntale al asistente
                {/* Solo se ve: el lector de pantalla dice "Pregúntale al asistente", y el chat ya avisa que responde una IA */}
                <span aria-hidden="true" className="rounded bg-lime-400 px-1.5 py-1 text-[11px] leading-none font-bold text-slate-900">
                  IA
                </span>
              </button>
              <EnVivo conectado={enVivo} />
            </div>

            <TiraDeDias
              dias={dias}
              elegido={dia}
              onElegir={(nuevoDia) => {
                setDiaElegido(nuevoDia);
                empezarDeNuevo();
              }}
            />

            {hora && (
              <SelectorDeHora
                horas={horas}
                elegida={hora.inicio}
                resaltadas={resaltadas.map((cambio) => cambio.hora)}
                onElegir={(nueva) => {
                  setHoraElegida({ dia, hora: nueva.hora });
                  empezarDeNuevo();
                }}
              />
            )}
          </div>

          <section ref={mapa} aria-labelledby="titulo-canchas" className="min-w-0">
            <h2 id="titulo-canchas" className="mb-2 font-semibold first-letter:uppercase">
              {diaLargo(dia)}
              {hora && ` · ${hora.hora}`}
            </h2>
            {delClub.isPending ? (
              <Cargando texto="Buscando horarios…" />
            ) : delClub.isError ? (
              <Aviso>{delClub.error.message}</Aviso>
            ) : hora ? (
              <MapaDeCanchas
                hora={hora}
                elegida={elegidaLibre?.cancha.id ?? null}
                resaltadas={resaltadas}
                onElegir={(recursoId) => {
                  const yaEstaba = elegidaLibre?.cancha.id === recursoId;
                  empezarDeNuevo();
                  if (!yaEstaba) setEleccion({ recursoId, inicio: hora.inicio });
                }}
              />
            ) : (
              <p>
                Ya no quedan horas para reservar este día.{" "}
                <button
                  type="button"
                  className="font-medium underline"
                  onClick={() => {
                    setDiaElegido(dias[1]);
                    empezarDeNuevo();
                  }}
                >
                  Ver mañana
                </button>
              </p>
            )}
            <div aria-hidden="true" className="mt-4 hidden items-start justify-between px-6 @3xl:flex">
              <Arbol className="w-16" />
              <Arbol className="w-12" />
              <Arbol className="w-24" />
            </div>
          </section>
        </div>
      </div>

      {/* Lo que pasa con la reserva aparece siempre en el mismo lugar: abajo, cerca del pulgar */}
      <div className="sticky bottom-4 z-10 mx-auto max-w-4xl space-y-2">
        {reservaHecha && (
          <Aviso tipo="exito">
            ¡Listo! Reservaste la {reservaHecha.recurso.nombre} el{" "}
            {describirHorario(reservaHecha.inicio, reservaHecha.fin, zonaHoraria)} ({formatearPesos(reservaHecha.precio)}).{" "}
            <Link href="/mis-reservas" className="font-medium underline">
              Ver mis reservas
            </Link>{" "}
            ·{" "}
            <button type="button" onClick={() => setViendoCorreo(true)} className="font-medium underline">
              Ver el correo de confirmación
            </button>
          </Aviso>
        )}
        {error && <Aviso>{error.message}</Aviso>}
        {elegidaTomada && !error && (
          <Aviso>
            Otra persona acaba de reservar la {elegidaTomada.cancha.nombre} a las {elegidaTomada.hora}. Elige otra cancha.
          </Aviso>
        )}
        {elegidaLibre && (
          <BarraParaReservar
            casilla={elegidaLibre}
            dia={dia}
            zonaHoraria={zonaHoraria}
            pronostico={pronosticoDeLaHora}
            conSesion={usuario !== null}
            cargando={reservar.isPending || entrarComoInvitado.isPending}
            onReservar={confirmar}
            onCancelar={() => setEleccion(null)}
          />
        )}
      </div>
      {reservaHecha && viendoCorreo && <VistaDelCorreo reservaId={reservaHecha.id} onCerrar={() => setViendoCorreo(false)} />}

      <p className="text-sm text-white/90">
        Abierto de {horaEnPunto(horaApertura)} a {horaEnPunto(horaCierre)}. La hora cuesta {formatearPesos(tarifa.precioNormal)}, y{" "}
        {formatearPesos(tarifa.precioPunta)} en hora punta: de lunes a viernes desde las {horaEnPunto(tarifa.inicioPuntaEntreSemana)} y
        todo el fin de semana. En cada hora, una rayita azul es una cancha libre.
      </p>

      <Asistente
        abierto={asistenteAbierto}
        onCerrar={() => setAsistenteAbierto(false)}
        conSesion={usuario !== null}
        onCambioDeReserva={mostrarLoDelAsistente}
      />
    </div>
  );
}
