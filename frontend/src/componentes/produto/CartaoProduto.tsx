import { Link } from "react-router-dom";
import type { Produto } from "../../tipos/catalogo";
import { formatarPreco } from "../../utilitarios/formatarPreco";

interface Props {
  produto: Produto;
}

export function CartaoProduto({ produto }: Props) {
  return (
    <Link
      to={`/produtos/${produto.slug}`}
      className="group block overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:shadow-lg"
    >
      <div className="aspect-square overflow-hidden bg-slate-100">
        {produto.main_image ? (
          <img
            src={produto.main_image}
            alt={produto.name}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-slate-400">
            Sem imagem
          </div>
        )}
      </div>

      <div className="space-y-1 p-4">
        {produto.brand && (
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            {produto.brand.name}
          </p>
        )}

        <h3 className="line-clamp-2 font-semibold text-slate-900">
          {produto.name}
        </h3>

        <div className="flex items-center gap-2">
          <span className="text-lg font-bold text-slate-900">
            {formatarPreco(produto.current_price)}
          </span>

          {produto.is_on_sale && (
            <span className="text-sm text-slate-400 line-through">
              {formatarPreco(produto.price)}
            </span>
          )}
        </div>

        {produto.is_on_sale && (
          <p className="text-xs font-semibold text-green-600">
            {produto.discount_percentage}% de desconto
          </p>
        )}
      </div>
    </Link>
  );
}