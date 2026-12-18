from datetime import timedelta
from decimal import Decimal
from uuid import uuid4

from django.utils import timezone
from rest_framework.test import APITestCase

from loja.models import Categoria, Produto, TipoProduto


class ProductFilterTests(APITestCase):
    @classmethod
    def setUpTestData(cls):
        sufixo = uuid4().hex[:8]

        cls.categoria = Categoria.objects.create(
            name="Feminino",
            slug=f"feminino-{sufixo}",
        )
        cls.tipo = TipoProduto.objects.create(
            name="Camiseta",
            slug=f"camiseta-{sufixo}",
        )

        cls.hoje = timezone.localdate()

        cls.produto_100 = Produto.objects.create(
            category=cls.categoria,
            productype=cls.tipo,
            name="Produto 100",
            slug=f"produto-100-{sufixo}",
            price=Decimal("100.00"),
        )
        cls.produto_50 = Produto.objects.create(
            category=cls.categoria,
            productype=cls.tipo,
            name="Produto 50",
            slug=f"produto-50-{sufixo}",
            price=Decimal("50.00"),
            is_featured=True,
        )
        cls.produto_promocao = Produto.objects.create(
            category=cls.categoria,
            productype=cls.tipo,
            name="Produto Promoção",
            slug=f"produto-promocao-{sufixo}",
            price=Decimal("200.00"),
            promotional_price=Decimal("40.00"),
            promotion_start=cls.hoje - timedelta(days=1),
            promotion_end=cls.hoje + timedelta(days=1),
        )
        cls.produto_promocao_futura = Produto.objects.create(
            category=cls.categoria,
            productype=cls.tipo,
            name="Produto Promoção Futura",
            slug=f"produto-promocao-futura-{sufixo}",
            price=Decimal("300.00"),
            promotional_price=Decimal("10.00"),
            promotion_start=cls.hoje + timedelta(days=1),
            promotion_end=cls.hoje + timedelta(days=2),
        )

    def get_results(self, query=""):
        response = self.client.get(f"/api/v1/produtos{query}")
        self.assertEqual(response.status_code, 200)
        return response.data["results"]

    def get_ids(self, query=""):
        return [item["id"] for item in self.get_results(query)]

    def test_filtro_preco_maximo_usa_promocao_ativa(self):
        resultados = self.get_results("?preco_max=60")
        ids = {item["id"] for item in resultados}

        self.assertEqual(
            ids,
            {
                self.produto_50.id,
                self.produto_promocao.id,
            },
        )

    def test_filtro_preco_minimo_ignora_promocao_futura(self):
        resultados = self.get_results("?preco_min=90&preco_max=310")
        ids = {item["id"] for item in resultados}

        self.assertEqual(
            ids,
            {
                self.produto_100.id,
                self.produto_promocao_futura.id,
            },
        )

    def test_ordem_menor_preco(self):
        ids = self.get_ids("?ordenar=menor_preco")

        self.assertEqual(
            ids,
            [
                self.produto_promocao.id,
                self.produto_50.id,
                self.produto_100.id,
                self.produto_promocao_futura.id,
            ],
        )

    def test_ordem_maior_preco(self):
        ids = self.get_ids("?ordenar=maior_preco")

        self.assertEqual(
            ids,
            [
                self.produto_promocao_futura.id,
                self.produto_100.id,
                self.produto_50.id,
                self.produto_promocao.id,
            ],
        )

    def test_ordem_padrao_coloca_destaque_primeiro(self):
        ids = self.get_ids("?ordenar=padrao")

        self.assertEqual(ids[0], self.produto_50.id)

    def test_filtro_promocao_retorna_somente_ativa(self):
        resultados = self.get_results("?promocao=true")
        ids = {item["id"] for item in resultados}

        self.assertEqual(ids, {self.produto_promocao.id})

    def test_rejeita_preco_minimo_maior_que_maximo(self):
        response = self.client.get(
            "/api/v1/produtos?preco_min=200&preco_max=50"
        )

        self.assertEqual(response.status_code, 400)
        self.assertIn("preco_min", response.data)

    def test_rejeita_preco_invalido(self):
        response = self.client.get(
            "/api/v1/produtos?preco_min=abc"
        )

        self.assertEqual(response.status_code, 400)
        self.assertIn("preco_min", response.data) # type: ignore

    def test_rejeita_ordenacao_invalida(self):
        response = self.client.get(
            "/api/v1/produtos?ordenar=aleatorio"
        )

        self.assertEqual(response.status_code, 400)
        self.assertIn("ordenar", response.data) # pyright: ignore[reportAttributeAccessIssue]