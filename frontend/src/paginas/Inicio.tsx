export default function Inicio() {
  return (
    <main className="min-h-screen bg-fundo p-8">
      <h1 className="font-titulo text-4xl font-bold text-texto">
        Catalago-JA
      </h1>

      <p className="font-corpo text-texto-secundario">
        Moda casual e streetwear.
      </p>

      <button className="mt-4 rounded-lg bg-marca px-4 py-2 font-corpo font-semibold text-texto hover:bg-marca-escura">
        Comprar
      </button>
    </main>
  );
}