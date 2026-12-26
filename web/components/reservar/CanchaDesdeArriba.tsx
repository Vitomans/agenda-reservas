import type { EstadoBloque } from "@/lib/tipos";

// Una cancha de pádel vista desde arriba (20 × 10 metros; una unidad del dibujo es 10 cm).
// El dibujo cuenta cómo está: vacía si está libre, con cuatro personas jugando si está ocupada,
// y con la pelota de Volea si la reserva es tuya. Es solo decoración: el botón que la contiene lo dice con palabras.

const JUGADORES = [
  { x: 30, y: 32, camiseta: "#ff7a45" },
  { x: 54, y: 72, camiseta: "#ff7a45" },
  { x: 142, y: 30, camiseta: "#ffffff" },
  { x: 160, y: 72, camiseta: "#ffffff" },
];

export function CanchaDesdeArriba({ estado, elegida = false }: { estado: EstadoBloque; elegida?: boolean }) {
  const seJuega = estado === "ocupado";

  return (
    <svg viewBox="-3 -3 211 112" aria-hidden="true" className="block h-auto w-full">
      {/* La sombra sobre el pasto, el piso alrededor y la superficie */}
      <rect x="8" y="9" width="198" height="98" rx="2" fill="#000" opacity="0.25" />
      <rect
        width="200"
        height="100"
        rx="2"
        fill="#dfe9ee"
        className={elegida ? "stroke-lime-400" : "stroke-white"}
        strokeWidth={elegida ? 5 : 1.5}
      />
      <rect x="4" y="4" width="192" height="92" fill={seJuega ? "#4a6fae" : "#1f66e5"} />
      {/* Las líneas de saque, la central y la red con su sombra */}
      <path d="M31 4v92 M169 4v92 M31 50h138" stroke="#fff" strokeWidth="1.8" fill="none" />
      <path d="M103 2v98" stroke="#000" strokeWidth="4" opacity="0.25" />
      <path d="M100 1v98" stroke="#fff" strokeWidth="3" />
      {/* Los vidrios de las esquinas */}
      {!elegida && <path d="M0 24V0h30 M170 0h30v24 M200 76v24h-30 M30 100H0V76" fill="none" stroke="#8fd0e8" strokeWidth="4" />}

      {seJuega && JUGADORES.map((jugador, i) => <Jugador key={i} {...jugador} turno={i} />)}

      {estado === "mio" && (
        <g>
          <circle cx="65" cy="50" r="15" className="fill-lime-400" />
          <path d="M57 50l6 6 11-12" fill="none" stroke="#0f172b" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </svg>
  );
}

function Jugador({ x, y, camiseta, turno }: { x: number; y: number; camiseta: string; turno: number }) {
  return (
    // Cada uno empieza en otro momento (delay negativo), para que no se muevan todos a la vez
    <g className="motion-safe:animate-jugar" style={{ animationDelay: `${turno * -0.9}s` }}>
      <ellipse cx={x + 3} cy={y + 4} rx="6.5" ry="4.5" fill="#000" opacity="0.3" />
      <path d={`M${x + 4} ${y - 2}l7-5`} stroke="#0f172b" strokeWidth="2" />
      <circle cx={x + 12} cy={y - 8} r="3.2" fill="#0f172b" />
      <ellipse cx={x} cy={y} rx="6.5" ry="4.5" fill={camiseta} />
      <circle cx={x} cy={y} r="3" fill="#4a2c1c" />
    </g>
  );
}

// Un árbol visto desde arriba, para el pasto alrededor de las canchas
export function Arbol({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" className={className}>
      <ellipse cx="68" cy="70" rx="48" ry="46" fill="#000" opacity="0.2" />
      <path
        d="M56 6c18-4 30 8 34 18 16 4 22 20 14 34 4 20-10 34-26 34-12 14-34 12-42 0C16 92 4 78 10 60 2 42 14 24 30 22 34 12 44 6 56 6z"
        fill="#3f9a5f"
      />
      <path d="M50 16c14-4 24 4 28 14 10 6 8 20-2 24-6 12-24 12-30 2-14 0-20-14-12-24 0-8 8-14 16-16z" fill="#62b877" />
    </svg>
  );
}
