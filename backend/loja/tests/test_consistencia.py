from datetime import timedelta
from decimal import Decimal

from django.core.exceptions import ValidationError
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase
from django.urls import reverse
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase, APIRequestFactory

from loja.models import (
    Categoria,
    ConfiguracaoLoja,
    ImagemProduto,
    Marca,
    Produto,
    TipoProduto,
    logo_loja_path,
)
from loja.serializers import ConfiguracaoLojaSerializer


class CatalogoBaseMixin:
    def criar_estrutura(self):
        self.categoria = Categoria.objects.create(
            name="Camisetas",
            slug="camisetas",
        )
        self.categoria_bermudas = Categoria.objects.create(
            name="Bermudas",
            slug="bermudas",
        )
        self.marca = Marca.objects.create(
            name="Marca A",
            slug="marca-a",
        )
        self.marca_b = Marca.objects.create(
            name="Marca B",
            slug="marca-b",
        )
        self.marca_vazia = Marca.objects.create(
            name="Marca Vazia",
            slug="marca-vazia",
        )
        self.tipo = TipoProduto.objects.create(
            name="Camiseta",
            slug="camiseta",
        )

    def criar_produto(self, **kwargs):
        dados = {
            "category": self.categoria,
            "brand": self.marca,
            "productype": self.tipo,
            "name": "Produto",
            "slug": "produto",
            "price": Decimal("100.00"),
        }
        dados.update(kwargs)
        return Produto.objects.create(**dados)


class PromocaoValidationTests(CatalogoBaseMixin, TestCase):
    def setUp(self):
        self.criar_estrutura()
        self.hoje = timezone.localdate()

    def test_rejeita_promocao_maior_ou_igual_ao_preco(self):
        produto = self.criar_produto(
            promotional_price=Decimal("100.00"),
            promotion_start=self.hoje,
            promotion_end=self.hoje + timedelta(days=5),
        )

        with self.assertRaises(ValidationError) as contexto:
            produto.full_clean()

        self.assertIn(
            "promotional_price",
            contexto.exception.message_dict,
        )

    def test_rejeita_promocao_com_data_inicial_ausente(self):
        produto = self.criar_produto(
            promotional_price=Decimal("80.00"),
            promotion_end=self.hoje + timedelta(days=5),
        )

        with self.assertRaises(ValidationError) as contexto:
            produto.full_clean()

        self.assertIn(
            "promotion_start",
            contexto.exception.message_dict,
        )

    def test_rejeita_data_final_anterior_a_inicial(self):
        produto = self.criar_produto(
            promotional_price=Decimal("80.00"),
            promotion_start=self.hoje,
            promotion_end=self.hoje - timedelta(days=1),
        )

        with self.assertRaises(ValidationError) as contexto:
            produto.full_clean()

        self.assertIn(
            "promotion_end",
            contexto.exception.message_dict,
        )


class FiltrosCombinadosTests(CatalogoBaseMixin, APITestCase):
    def setUp(self):
        self.criar_estrutura()

        self.produto_100 = self.criar_produto(
            name="Camiseta Barata",
            slug="camiseta-barata",
            price=Decimal("100.00"),
        )
        self.produto_150 = self.criar_produto(
            name="Camiseta Cara",
            slug="camiseta-cara",
            price=Decimal("150.00"),
        )
        self.criar_produto(
            name="Bermuda Marca B",
            slug="bermuda-marca-b",
            category=self.categoria_bermudas,
            brand=self.marca_b,
            price=Decimal("200.00"),
        )

    def test_combina_categoria_marca_preco_e_ordenacao(self):
        response = self.client.get(
            reverse("loja:produtos"),
            {
                "category": "camisetas",
                "brand": "marca-a",
                "preco_min": "90",
                "preco_max": "160",
                "ordenar": "maior_preco",
            },
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        resultados = response.data["results"]
        self.assertEqual(len(resultados), 2)
        self.assertEqual(resultados[0]["id"], self.produto_150.id)
        self.assertEqual(resultados[1]["id"], self.produto_100.id)

    def test_marca_com_produtos_retorna_contagem_correta(self):
        self.criar_produto(
            name="Camiseta Inativa",
            slug="camiseta-inativa",
            is_active=False,
        )

        response = self.client.get(
            reverse("loja:marcas"),
            {"com_produtos": "true"},
        )

        marcas = {item["slug"]: item for item in response.data}
        self.assertIn("marca-a", marcas)
        self.assertIn("marca-b", marcas)
        self.assertNotIn("marca-vazia", marcas)
        self.assertEqual(marcas["marca-a"]["active_products_count"], 2)

    def test_categoria_com_produtos_oculta_categoria_vazia(self):
        self.criar_produto(
            name="Camiseta Inativa",
            slug="camiseta-inativa",
            is_active=False,
        )

        response = self.client.get(
            reverse("loja:categoria"),
            {"com_produtos": "true"},
        )

        categorias = {item["slug"]: item for item in response.data}
        self.assertIn("camisetas", categorias)
        self.assertIn("bermudas", categorias)
        self.assertEqual(
            categorias["camisetas"]["active_products_count"],
            2,
        )


class ImagemConsistenciaTests(CatalogoBaseMixin, TestCase):
    def setUp(self):
        self.criar_estrutura()
        self.produto = self.criar_produto()

    def test_rejeita_extensao_de_imagem_invalida(self):
        imagem = ImagemProduto(
            product=self.produto,
            image=SimpleUploadedFile(
                "produto.gif",
                b"conteudo",
                content_type="image/gif",
            ),
        )

        with self.assertRaises(ValidationError) as contexto:
            imagem.full_clean()

        self.assertIn("image", contexto.exception.message_dict)

    def test_rejeita_imagem_acima_do_limite(self):
        conteudo = b"x" * (5 * 1024 * 1024 + 1)
        imagem = ImagemProduto(
            product=self.produto,
            image=SimpleUploadedFile(
                "produto.jpg",
                conteudo,
                content_type="image/jpeg",
            ),
        )

        with self.assertRaises(ValidationError) as contexto:
            imagem.full_clean()

        self.assertIn("image", contexto.exception.message_dict)


class LogoLojaConsistenciaTests(TestCase):
    def test_logo_da_loja_usa_uuid_no_caminho(self):
        configuracao = ConfiguracaoLoja(nome_loja="Loja Teste")

        caminho = logo_loja_path(configuracao, "Logo.PNG")

        self.assertTrue(caminho.startswith("loja/logo/"))
        self.assertTrue(caminho.endswith(".png"))
        self.assertNotIn("Logo.PNG", caminho)

    def test_serializer_devolve_url_absoluta_do_logo(self):
        configuracao = ConfiguracaoLoja.carregar()
        configuracao.logo = "loja/logo/teste.png"
        configuracao.save()

        request = APIRequestFactory().get("/")
        dados = ConfiguracaoLojaSerializer(
            configuracao,
            context={"request": request},
        ).data

        self.assertTrue(dados["logo"].startswith("http://testserver"))