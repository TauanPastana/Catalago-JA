from decimal import Decimal

from django.core.exceptions import ValidationError
from rest_framework.test import APITestCase

from loja.models import Categoria, Produto, TipoProduto
from loja.serializers import ProductSerializer


class ProductPriceModelTest(APITestCase):
    def setUp(self):
        self.categoria = Categoria.objects.create(
            name="Feminino",
            slug="feminino",
        )
        self.tipo = TipoProduto.objects.create(
            name="Camiseta",
            slug="camiseta",
        )

    def test_preco_zero_e_invalido(self):
        produto = Produto(
            category=self.categoria,
            productype=self.tipo,
            name="Produto com preço zero",
            slug="produto-preco-zero",
            price=Decimal("0.00"),
        )

        with self.assertRaises(ValidationError) as erro:
            produto.full_clean()

        self.assertIn("price", erro.exception.message_dict)

    def test_preco_negativo_e_invalido(self):
        produto = Produto(
            category=self.categoria,
            productype=self.tipo,
            name="Produto com preço negativo",
            slug="produto-preco-negativo",
            price=Decimal("-10.00"),
        )

        with self.assertRaises(ValidationError) as erro:
            produto.full_clean()

        self.assertIn("price", erro.exception.message_dict)

    def test_preco_valido(self):
        produto = Produto(
            category=self.categoria,
            productype=self.tipo,
            name="Produto com preço válido",
            slug="produto-preco-valido",
            price=Decimal("99.90"),
        )

        produto.full_clean()


class ProductPriceSerializerTest(APITestCase):
    def test_serializer_rejeita_preco_zero(self):
        serializer = ProductSerializer(
            data={
                "name": "Produto teste",
                "slug": "produto-teste",
                "price": "0.00",
            }
        )

        self.assertFalse(serializer.is_valid())
        self.assertIn("price", serializer.errors)

    def test_serializer_aceita_preco_valido(self):
        serializer = ProductSerializer(
            data={
                "name": "Produto teste",
                "slug": "produto-teste",
                "price": "99.90",
            }
        )

        self.assertTrue(serializer.is_valid(), serializer.errors)