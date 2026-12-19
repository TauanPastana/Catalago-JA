import { useRef, useState, type MouseEvent, type TouchEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface Props {
  fotos: string[];
  nome: string;
  selo?: string | null;
}

export function GaleriaProduto({ fotos, nome, selo }: Props) {
  const [indice, setIndice] = useState(0);
  const [zoom, setZoom] = useState({ ativo: false, x: 50, y: 50 });
  const inicioToque = useRef<number | null>(null);

  const total = fotos.length;
  const indiceSeguro = Math.min(indice, Math.max(total - 1, 0));

  function ir(novo: number) {
    if (total === 0) return;
    setIndice((novo + total) % total);
  }

  function aoMoverMouse(evento: MouseEvent<HTMLDivElement>) {
    const area = evento.currentTarget.getBoundingClientRect();

    setZoom({
      ativo: true,
      x: ((evento.clientX - area.left) / area.width) * 100,
      y: ((evento.clientY - area.top) / area.height) * 100,
    });
  }

  function aoTocar(evento: TouchEvent<HTMLDivElement>) {
    inicioToque.current = evento.touches[0].clientX;
  }

  function aoSoltar(evento: TouchEvent<HTMLDivElement>) {
    if (inicioToque.current === null) return;

    const diferenca = evento.changedTouches[0].clientX - inicioToque.current;
    inicioToque.current = null;

    if (Math.abs(diferenca) < 40) return;
    ir(indiceSeguro + (diferenca < 0 ? 1 : -1));
  }

  return (
    <div className="flex flex-col gap-3 lg:flex-row-reverse lg:self-start">
      <div
        onMouseMove={aoMoverMouse}
        onMouseLeave={() => setZoom((atual) => ({ ...atual, ativo: false }))}
        onTouchStart={aoTocar}
        onTouchEnd={aoSoltar}
        className="group relative aspect-square min-w-0 flex-1 overflow-hidden rounded-2xl border border-borda bg-superficie lg:self-start"
      >
        {total > 0 ? (
          fotos.map((foto, posicao) => (
            <img
              key={foto}
              src={foto}
              alt={posicao === 0 ? nome : ""}
              draggable={false}
              style={{ transformOrigin: `${zoom.x}% ${zoom.y}%` }}
              className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-300 ${
                posicao === indiceSeguro ? "opacity-100" : "opacity-0"
              } ${zoom.ativo ? "lg:scale-150" : ""}`}
            />
          ))
        ) : (
          <div className="flex h-full items-center justify-center font-corpo text-sm text-texto-secundario">
            Sem imagem
          </div>
        )}

        {selo && (
          <span className="absolute left-3 top-3 z-10 rounded-lg bg-gradient-to-br from-neutral-700 via-neutral-900 to-black px-3 py-2 font-titulo text-base font-extrabold leading-none tracking-tight text-white shadow-md ring-1 ring-marca">
            {selo}
          </span>
        )}

        {total > 1 && (
          <>
            <button
              type="button"
              aria-label="Foto anterior"
              onClick={() => ir(indiceSeguro - 1)}
              className="absolute left-3 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-texto opacity-0 shadow-md transition hover:bg-marca group-hover:opacity-100 lg:flex"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <button
              type="button"
              aria-label="Próxima foto"
              onClick={() => ir(indiceSeguro + 1)}
              className="absolute right-3 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-texto opacity-0 shadow-md transition hover:bg-marca group-hover:opacity-100 lg:flex"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <span className="pointer-events-none absolute bottom-3 right-3 z-10 rounded-full bg-black/55 px-2.5 py-1 font-corpo text-xs font-semibold text-white">
              {indiceSeguro + 1}/{total}
            </span>
          </>
        )}
      </div>

      {total > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1 lg:max-h-[34rem] lg:flex-col lg:self-start lg:overflow-y-auto lg:overflow-x-hidden lg:pb-0 lg:pr-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {fotos.map((foto, posicao) => (
            <button
              key={foto}
              type="button"
              onClick={() => setIndice(posicao)}
              aria-label={`Ver foto ${posicao + 1}`}
              aria-current={posicao === indiceSeguro}
              className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 bg-superficie transition sm:h-20 sm:w-20 ${
                posicao === indiceSeguro
                  ? "border-marca"
                  : "border-transparent opacity-70 hover:border-borda hover:opacity-100"
              }`}
            >
              <img src={foto} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}