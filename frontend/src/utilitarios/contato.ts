export function somenteDigitos(valor?: string | null) {
  return (valor ?? "").replace(/\D/g, "");
}

export function urlWhatsapp(numero?: string | null, texto?: string) {
  const digitos = somenteDigitos(numero);
  if (!digitos) return null;

  const completo = digitos.length <= 11 ? `55${digitos}` : digitos;
  const parametro = texto ? `?text=${encodeURIComponent(texto)}` : "";

  return `https://wa.me/${completo}${parametro}`;
}

export function formatarTelefone(numero?: string | null) {
  let digitos = somenteDigitos(numero);

  if (digitos.startsWith("55") && digitos.length > 11) {
    digitos = digitos.slice(2);
  }

  if (digitos.length === 11) {
    return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7)}`;
  }

  if (digitos.length === 10) {
    return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 6)}-${digitos.slice(6)}`;
  }

  return numero ?? "";
}

export function perfilInstagram(valor?: string | null) {
  const bruto = (valor ?? "").trim();
  if (!bruto) return null;

  const eUrl = bruto.startsWith("http");
  const usuario = eUrl
    ? (bruto.replace(/\/+$/, "").split("/").pop() ?? "")
    : bruto.replace("@", "");

  const limpo = usuario.split("?")[0];
  if (!limpo) return null;

  return {
    usuario: `@${limpo}`,
    url: eUrl ? bruto : `https://instagram.com/${limpo}`,
  };
}