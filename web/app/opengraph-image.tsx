import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

// La imagen que se ve al compartir el link (en WhatsApp, LinkedIn, Slack...).
// Next.js la dibuja una vez al compilar, a partir de este JSX, y agrega sola las etiquetas og:image.
// Solo entiende flexbox y estilos escritos en cada elemento: aquí no hay Tailwind.

export const alt = "Volea: reserva tu cancha de pádel y mira los horarios libres en tiempo real";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// La misma letra del logo (ver app/layout.tsx), con su licencia en assets/OFL.txt
const barlow = await readFile(join(process.cwd(), "assets/BarlowCondensed-BoldItalic.ttf"));

const PASTO = "#1d6242"; // --pasto en app/globals.css
const LIMA = "#9ae600"; // lime-400

// Una muestra del club visto desde arriba, como en la página (ver components/reservar/CanchaDesdeArriba.tsx)
const CANCHAS = [
  { nombre: "CANCHA 1", texto: "OCUPADA", seJuega: true },
  { nombre: "CANCHA 2", texto: "$16.000", elegida: true },
  { nombre: "CANCHA 3", texto: "$16.000" },
  { nombre: "CANCHA 4", texto: "OCUPADA", seJuega: true },
];
const JUGADORES = [
  { x: 30, y: 32, color: "#ff7a45" },
  { x: 54, y: 72, color: "#ff7a45" },
  { x: 142, y: 30, color: "#ffffff" },
  { x: 160, y: 72, color: "#ffffff" },
];

export default function ImagenParaCompartir() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        background: PASTO,
        color: "white",
        fontFamily: "Barlow",
        padding: "56px 60px",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 470 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <svg viewBox="0 0 32 32" width="64" height="64">
            <circle cx="16" cy="16" r="14" fill={LIMA} />
            <path
              d="M7 7.5c5.5 4.5 5.5 12.5 0 17M25 7.5c-5.5 4.5-5.5 12.5 0 17"
              fill="none"
              stroke="white"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
          <span style={{ fontSize: 64, letterSpacing: 2 }}>VOLEA</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontSize: 100, lineHeight: 0.9 }}>RESERVA TU CANCHA DE PÁDEL</span>
          <span style={{ fontSize: 36, color: "#e4f3ea", marginTop: 24 }}>Los horarios libres, en tiempo real</span>
        </div>

        <span style={{ fontSize: 23, color: "#bbf451" }}>Demo de portafolio · Next.js · Express · PostgreSQL · Socket.io</span>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", width: 560, gap: 24, marginLeft: "auto", alignSelf: "center" }}>
        {CANCHAS.map(({ nombre, texto, seJuega, elegida }) => (
          <div key={nombre} style={{ display: "flex", flexDirection: "column", width: 268 }}>
            <svg viewBox="-3 -3 206 106" width="268" height="138">
              <rect width="200" height="100" fill="#dfe9ee" stroke={elegida ? LIMA : "#ffffff"} strokeWidth={elegida ? 6 : 2} />
              <rect x="4" y="4" width="192" height="92" fill={seJuega ? "#4a6fae" : "#1f66e5"} />
              <path d="M31 4v92 M169 4v92 M31 50h138" stroke="#ffffff" strokeWidth="2" fill="none" />
              <path d="M100 1v98" stroke="#ffffff" strokeWidth="4" />
              {(seJuega ? JUGADORES : []).map(({ x, y, color }) => (
                <circle key={x} cx={x} cy={y} r="6.5" fill={color} />
              ))}
            </svg>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28, marginTop: 6 }}>
              <span>{nombre}</span>
              <span>{texto}</span>
            </div>
          </div>
        ))}
      </div>
    </div>,
    { ...size, fonts: [{ name: "Barlow", data: barlow, style: "italic", weight: 700 }] },
  );
}
