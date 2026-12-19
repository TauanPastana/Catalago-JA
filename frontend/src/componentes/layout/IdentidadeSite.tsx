import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { buscarConfiguracoes } from "../../servicos/catalogo";
import { resolverImagem } from "../../utilitarios/imagem";

export function IdentidadeSite() {
  const configuracoes = useQuery({
    queryKey: ["configuracoes"],
    queryFn: buscarConfiguracoes,
    staleTime: 1000 * 60 * 10,
  });

  const logo = resolverImagem(configuracoes.data?.logo);

  useEffect(() => {
    if (!logo) return;

    let icone = document.querySelector<HTMLLinkElement>("link[rel~='icon']");

    if (!icone) {
      icone = document.createElement("link");
      icone.rel = "icon";
      document.head.appendChild(icone);
    }

    icone.removeAttribute("type");
    icone.href = logo;
  }, [logo]);

  return null;
}