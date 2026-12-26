import { expect, test } from "@playwright/test";
import { cancelarMisReservas, elegirManana, elegirPrimeraLibre, horas, mapa } from "./ayudantes";

test.afterEach(async ({ page }) => {
  await cancelarMisReservas(page);
});

test("un visitante ve los horarios sin entrar y reserva como invitado", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Reserva tu cancha" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Entrar" })).toBeVisible();

  await elegirManana(page);
  const { cancha } = await elegirPrimeraLibre(page);
  // La barra para reservar dice el tiempo que hará a esa hora (en los e2e, un pronóstico de ejemplo, sin internet)
  await expect(page.getByText(/Pronóstico: \d+ °C · /)).toBeVisible();
  await expect(page.getByRole("link", { name: "Datos de MET Norway" })).toBeVisible();
  await page.getByRole("button", { name: "Reservar como invitado" }).click();

  await expect(page.getByText(`¡Listo! Reservaste la ${cancha}`)).toBeVisible();
  await expect(mapa(page).getByRole("button", { name: `${cancha}, Tu reserva` })).toBeVisible();
  // Ya entró como invitado: el menú muestra sus reservas
  await expect(page.getByRole("link", { name: "Mis reservas", exact: true })).toBeVisible();
});

test("la página parte con una hora elegida, y al tocar otra cambia el mapa", async ({ page }) => {
  await page.goto("/");
  await elegirManana(page);

  // La página ya parte con una hora elegida, así las canchas se ven sin tocar nada
  await expect(horas(page).getByRole("button", { pressed: true })).toHaveCount(1);
  await expect(mapa(page).getByRole("listitem")).toHaveCount(4);

  const ultima = horas(page).getByRole("button").last();
  const hora = (await ultima.getAttribute("data-hora"))!;
  await ultima.click();
  await expect(mapa(page)).toHaveAccessibleName(new RegExp(` · ${hora}$`));
});

test("cuando alguien reserva, la pantalla de otra persona se actualiza sola", async ({ page, browser, baseURL }) => {
  // Otra persona, en otro navegador, mira el mismo día y la misma hora
  const otra = await (await browser.newContext({ baseURL, locale: "es-CL" })).newPage();
  for (const pantalla of [page, otra]) {
    await pantalla.goto("/");
    await elegirManana(pantalla);
  }
  await expect(otra.getByText("En vivo", { exact: true })).toBeVisible();

  const { hora, cancha } = await elegirPrimeraLibre(page);
  await page.getByRole("button", { name: "Reservar como invitado" }).click();
  await expect(page.getByText("¡Listo!")).toBeVisible();

  // Sin recargar: un aviso dice qué pasó y la cancha aparece ocupada
  await expect(otra.getByText(`Alguien acaba de reservar la ${cancha} a las ${hora}`)).toBeVisible();
  await horas(otra).getByRole("button", { name: new RegExp(`^${hora}`) }).click();
  await expect(mapa(otra).getByRole("button", { name: `${cancha}, Ocupada` })).toBeVisible();
  await otra.context().close();
});

test("en Mis reservas se ve el correo y se cancela la reserva", async ({ page }) => {
  await page.goto("/");
  await elegirManana(page);
  await elegirPrimeraLibre(page);
  await page.getByRole("button", { name: "Reservar como invitado" }).click();
  await page.getByRole("link", { name: "Ver mis reservas" }).click();

  await expect(page.getByRole("heading", { name: "Mis reservas" })).toBeVisible();
  await page.getByRole("button", { name: "Ver correo" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");

  await page.getByRole("button", { name: "Cancelar", exact: true }).click();
  await page.getByRole("button", { name: "Sí, cancelar" }).click();

  await expect(page.getByText("Reserva cancelada.")).toBeVisible();
  await expect(page.getByText("No tienes reservas próximas.")).toBeVisible();
});
