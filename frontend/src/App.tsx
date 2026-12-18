import { Routes, Route } from "react-router-dom";
import Inicio from "./paginas/Inicio";
import Produtos from "./paginas/Produtos";
import DetalheProduto from "./paginas/DetalheProduto";
import Carrinho from "./paginas/Carrinho";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Inicio />} />
      <Route path="/produtos" element={<Produtos />} />
      <Route path="/produtos/:slug" element={<DetalheProduto />} />
      <Route path="/carrinho" element={<Carrinho />} />
    </Routes>
  );
}