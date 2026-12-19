import { SecaoComprePor } from "../componentes/home/SecaoComprePor";
import { SecaoProdutos } from "../componentes/home/SecaoProdutos";
import { buscarNovidades, buscarProdutos } from "../servicos/catalogo";
import { useTituloPagina } from "../utilitarios/useTituloPagina";

export default function Inicio() {
  useTituloPagina();

  return (
    <main className="min-h-screen bg-fundo">
      <SecaoComprePor />

      <SecaoProdutos
        chave="destaques"
        titulo="Destaques"
        subtitulo="Os produtos que a gente mais indica."
        linkVerTodos="/produtos?destaque=true"
        buscar={async () =>
          (await buscarProdutos({ destaque: true, page_size: 12 })).results
        }
      />

      <SecaoProdutos
        chave="promocoes"
        titulo="Promoções"
        subtitulo="Preços especiais por tempo limitado."
        linkVerTodos="/produtos?promocao=true"
        fundo="suave"
        buscar={async () =>
          (await buscarProdutos({ promocao: true, page_size: 12 })).results
        }
      />

      <SecaoProdutos
        chave="novidades"
        titulo="Novidades"
        subtitulo="Acabou de chegar na loja."
        linkVerTodos="/produtos?ordenar=novidades"
        buscar={buscarNovidades}
      />
    </main>
  );
}