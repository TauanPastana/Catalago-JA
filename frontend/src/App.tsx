import { Routes, Route } from "react-router-dom";
import { Cabecalho } from "./componentes/layout/Cabecalho";
import { Rodape } from "./componentes/layout/Rodape";
import { IdentidadeSite } from "./componentes/layout/IdentidadeSite";
import Inicio from "./paginas/Inicio";
import Produtos from "./paginas/Produtos";
import DetalheProduto from "./paginas/DetalheProduto";
import Carrinho from "./paginas/Carrinho";
import NaoEncontrado from "./paginas/NaoEncontrado";

export default function App() {
  return (
    <>
      <IdentidadeSite />
      <Cabecalho />

      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/produtos" element={<Produtos />} />
        <Route path="/produtos/:slug" element={<DetalheProduto />} />
        <Route path="/carrinho" element={<Carrinho />} />
        <Route path="*" element={<NaoEncontrado />} />
      </Routes>

      <Rodape />
    </>
  );
}