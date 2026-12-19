import { Routes, Route } from "react-router-dom";
import { Cabecalho } from "./componentes/layout/Cabecalho";
import { Rodape } from "./componentes/layout/Rodape";
import Inicio from "./paginas/Inicio";
import Produtos from "./paginas/Produtos";
import DetalheProduto from "./paginas/DetalheProduto";
import Carrinho from "./paginas/Carrinho";

export default function App() {
  return (
    <>
      <Cabecalho />

      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/produtos" element={<Produtos />} />
        <Route path="/produtos/:slug" element={<DetalheProduto />} />
        <Route path="/carrinho" element={<Carrinho />} />
      </Routes>

      <Rodape />
    </>
  );
}