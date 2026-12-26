import { expect, type Page } from "@playwright/test";

// Pasos que comparten los tests e2e

// El mapa con las canchas (su título es, por ejemplo, "miércoles 21 de octubre · 19:00")
export function mapa(pagina: Page) {
  return pagina.getByRole("region", { name: / · / });
}

export function horas(pagina: Page) {
  return pagina.getByRole("group", { name: "Hora", exact: true });
}

// Se reserva siempre mañana: hoy, en la noche, podrían no quedar horas
export async function elegirManana(pagina: Page) {
  const manana = pagina.getByRole("group", { name: "Día" }).getByRole("button").nth(1);
  await manana.click();
  const nombre = (await manana.getAttribute("aria-label"))!;
  await expect(mapa(pagina)).toHaveAccessibleName(new RegExp(`^${nombre} · `));
}

// Toca la primera hora con canchas libres y su primera cancha libre. Devuelve cuáles eran, por ejemplo "10:00" y "Cancha 1".
export async function elegirPrimeraLibre(pagina: Page) {
  const botonDeHora = horas(pagina).getByRole("button", { name: /libre/ }).first();
  const hora = (await botonDeHora.getAttribute("aria-label"))!.split(",")[0];
  await botonDeHora.click();
  await expect(mapa(pagina)).toHaveAccessibleName(new RegExp(` · ${hora}$`));

  const botonDeCancha = mapa(pagina).getByRole("button", { name: /Libre/ }).first();
  const cancha = (await botonDeCancha.getAttribute("aria-label"))!.split(",")[0];
  await botonDeCancha.click();
  return { hora, cancha };
}

// Cancela las reservas que hizo el jugador de esta página, para que la siguiente vez queden horas libres
export async function cancelarMisReservas(pagina: Page) {
  const respuesta = await pagina.request.get("/api/reservas/mias");
  if (!respuesta.ok()) return; // nadie entró en esta página

  const { reservas } = (await respuesta.json()) as { reservas: { id: string }[] };
  for (const reserva of reservas) {
    await pagina.request.delete(`/api/reservas/${reserva.id}`);
  }
}
