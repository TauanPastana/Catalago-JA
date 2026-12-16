from rest_framework.test import APITestCase

from loja.models import Categoria, Produto, TipoProduto


class ProductPaginationTest(APITestCase):
    def setUp(self):
        categoria = Categoria.objects.create(
            name="Feminino",
            slug="feminino",
        )
        tipo = TipoProduto.objects.create(
            name="Camiseta",
            slug="camiseta",
        )

        for numero in range(13):
            Produto.objects.create(
                category=categoria,
                productype=tipo,
                name=f"Produto {numero}",
                slug=f"produto-{numero}",
                price="99.90",
            )

    def test_lista_produtos_paginados(self):
        response = self.client.get("/api/v1/produtos")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["count"], 13)
        self.assertEqual(len(response.data["results"]), 12)
        self.assertIsNotNone(response.data["next"])

    def test_segunda_pagina_tem_um_produto(self):
        response = self.client.get("/api/v1/produtos?page=2")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data["results"]), 1)
        self.assertIsNotNone(response.data["previous"])