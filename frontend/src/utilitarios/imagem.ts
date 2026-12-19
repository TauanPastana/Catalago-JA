import { api } from "./api";

export function resolverImagem(caminho: string | null | undefined) {
  if (!caminho) return null;
  if (caminho.startsWith("http")) return caminho;

  try {
    const origem = new URL(api.defaults.baseURL ?? "").origin;
    return `${origem}${caminho}`;
  } catch {
    return caminho;
  }
}