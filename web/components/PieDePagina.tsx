const REPO = "https://github.com/Vitomans/agenda-reservas";

// Al pie de cada página: que el club es ficticio y sus socios son simulados, quién lo hizo y dónde ver el código y la API
// "tono" es claro sobre el pasto de la página de reservar
export function PieDePagina({ tono = "oscuro" }: { tono?: "oscuro" | "claro" }) {
  return (
    <footer className={`mx-auto w-full max-w-5xl px-4 pt-4 pb-8 text-center text-xs ${tono === "claro" ? "text-white/85" : "text-slate-600"}`}>
      <p>
        Volea es un club ficticio y sus socios son simulados: reservan y cancelan mientras miras, para mostrar el
        tiempo real. Es un demo de portafolio hecho por{" "}
        <a href="https://github.com/Vitomans" className="font-medium underline-offset-2 hover:underline">
          Victor Mendez
        </a>
        .
      </p>
      <p className="mt-1">
        <a href={REPO} className="font-medium underline-offset-2 hover:underline">
          Código en GitHub
        </a>
        {" · "}
        <a href="/docs" className="font-medium underline-offset-2 hover:underline">
          Documentación de la API
        </a>
      </p>
    </footer>
  );
}
