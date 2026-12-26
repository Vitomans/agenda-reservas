import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { MapaDeCanchas } from "@/components/reservar/MapaDeCanchas";
import { SelectorDeHora } from "@/components/reservar/SelectorDeHora";
import { casillasDelClub } from "@/lib/casillas";
import { diaInicial, horaMasCercana } from "@/lib/horas";
import type { EstadoBloque, Horario, HoraDelClub } from "@/lib/tipos";

function hora(texto: string, estados: EstadoBloque[], precio = 16_000): HoraDelClub {
  return {
    inicio: `2026-10-25T${texto}:00.000Z`,
    fin: `2026-10-25T${texto}:59.000Z`,
    hora: texto,
    precio,
    canchas: estados.map((estado, i) => ({ id: `cancha-${i + 1}`, nombre: `Cancha ${i + 1}`, estado })),
  };
}

const HORAS = [
  hora("18:00", ["libre", "ocupado", "libre"]),
  hora("19:00", ["ocupado", "libre", "ocupado"]),
  hora("20:00", ["ocupado", "ocupado", "ocupado"]),
  hora("21:00", ["mio", "libre", "pasado"]),
];

describe("SelectorDeHora", () => {
  it("dice cuántas canchas quedan libres a cada hora, con el precio, y marca la elegida", () => {
    render(<SelectorDeHora horas={HORAS} elegida={HORAS[1].inicio} onElegir={() => {}} />);

    expect(screen.getByRole("button", { name: "18:00, 2 canchas libres, $16.000" })).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("button", { name: "19:00, 1 cancha libre, $16.000" })).toHaveAttribute("aria-pressed", "true");
  });

  it("una hora llena también se puede mirar", async () => {
    const onElegir = vi.fn();
    render(<SelectorDeHora horas={HORAS} elegida={HORAS[0].inicio} onElegir={onElegir} />);

    await userEvent.click(screen.getByRole("button", { name: "20:00, Lleno" }));

    expect(onElegir).toHaveBeenCalledWith(HORAS[2]);
  });

  it("resalta la hora que otra persona acaba de cambiar", () => {
    render(<SelectorDeHora horas={HORAS} elegida={HORAS[0].inicio} onElegir={() => {}} resaltadas={["19:00"]} />);

    expect(screen.getByRole("button", { name: /^19:00/ })).toHaveClass("motion-safe:animate-destello");
    expect(screen.getByRole("button", { name: /^18:00/ })).not.toHaveClass("motion-safe:animate-destello");
  });
});

describe("MapaDeCanchas", () => {
  it("solo deja elegir las canchas libres", async () => {
    const onElegir = vi.fn();
    render(<MapaDeCanchas hora={HORAS[3]} elegida={null} onElegir={onElegir} />);

    expect(screen.getByRole("button", { name: "Cancha 1, Tu reserva" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Cancha 3, Ya pasó" })).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "Cancha 2, Libre, $16.000" }));

    expect(onElegir).toHaveBeenCalledWith("cancha-2");
  });

  it("si otra persona tomó la cancha elegida, se ve ocupada y no elegida", () => {
    render(<MapaDeCanchas hora={HORAS[1]} elegida="cancha-1" onElegir={() => {}} />);

    const boton = screen.getByRole("button", { name: "Cancha 1, Ocupada" });
    expect(boton).toBeDisabled();
    expect(boton).not.toHaveAttribute("aria-pressed");
  });

  it("resalta la cancha que cambió, solo si es a la hora que se mira", () => {
    render(
      <MapaDeCanchas
        hora={HORAS[0]}
        elegida={null}
        onElegir={() => {}}
        resaltadas={[
          { hora: "18:00", cancha: "Cancha 2" },
          { hora: "19:00", cancha: "Cancha 1" },
        ]}
      />,
    );

    expect(screen.getByRole("button", { name: /^Cancha 2/ })).toHaveClass("motion-safe:animate-destello");
    expect(screen.getByRole("button", { name: /^Cancha 1/ })).not.toHaveClass("motion-safe:animate-destello");
  });
});

describe("horaMasCercana", () => {
  it("elige la hora con canchas libres más cercana", () => {
    expect(horaMasCercana(HORAS, "19:00")?.hora).toBe("19:00");
    expect(horaMasCercana([HORAS[0], HORAS[2]], "20:00")?.hora).toBe("18:00");
  });

  it("con todo lleno elige la más cercana igual, y sin horas no elige nada", () => {
    expect(horaMasCercana([HORAS[2]], "19:00")?.hora).toBe("20:00");
    expect(horaMasCercana([], "19:00")).toBeUndefined();
  });
});

describe("diaInicial", () => {
  const HORARIO: Horario = {
    zonaHoraria: "America/Santiago",
    horaApertura: 8,
    horaCierre: 23,
    dias: ["2026-12-25", "2026-12-26"],
    tarifa: { precioNormal: 12_000, precioPunta: 16_000, inicioPuntaEntreSemana: 18 },
  };

  it("parte en hoy, y desde las 20:00 en mañana", () => {
    expect(diaInicial(HORARIO, new Date("2026-12-25T22:59:00Z"))).toBe("2026-12-25"); // 19:59 en Chile
    expect(diaInicial(HORARIO, new Date("2026-12-25T23:00:00Z"))).toBe("2026-12-26"); // 20:00
    expect(diaInicial(HORARIO, new Date("2026-12-26T03:30:00Z"))).toBe("2026-12-25"); // 00:30: la API ya manda el día nuevo como hoy
  });
});

describe("casillasDelClub", () => {
  it("convierte cada hora en una casilla por cancha", () => {
    const casillas = casillasDelClub([HORAS[0]]);

    expect(casillas).toHaveLength(3);
    expect(casillas[1]).toEqual({
      cancha: { id: "cancha-2", nombre: "Cancha 2" },
      inicio: HORAS[0].inicio,
      fin: HORAS[0].fin,
      hora: "18:00",
      precio: 16_000,
      estado: "ocupado",
    });
  });
});
