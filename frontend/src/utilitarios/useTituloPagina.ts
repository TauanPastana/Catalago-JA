import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { buscarConfiguracoes } from "../servicos/catalogo";

export function useTituloPagina(titulo?: string | null) {
  const configuracoes = useQuery({
    queryKey: ["configuracoes"],
    queryFn: buscarConfiguracoes,
    staleTime: 1000 * 60 * 10,
  });

  const loja = configuracoes.data?.nome_loja || "JA Multimarcas";

  useEffect(() => {
    document.title = titulo ? `${titulo} | ${loja}` : loja;
  }, [titulo, loja]);
}