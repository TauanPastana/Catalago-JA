from decimal import Decimal

from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from loja.models import (
    Categoria,
    ConfiguracaoLoja,
    Produto,
    TipoProduto,
)
from loja.serializers import ProductSerializer


class ConfiguracaoLojaAPITests(APITestCase):
    def setUp(self):
        self.url = reverse("loja:configuracoes")

    def test_get_cria_configuracao_unica(self):
        response = self.client.get(self.url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(ConfiguracaoLoja.objects.count(), 1)
        self.assertIn("nome_loja", response.data) # type: ignore

    def test_get_expoe_formas_de_pagamento(self):
        configuracao = ConfiguracaoLoja.carregar()
        configuracao.aceita_dinheiro = False
        configuracao.save()

        response = self.client.get(self.url)

        self.assertNotIn("Dinheiro", response.data["formas_pagamento"])
        self.assertIn("Pix", response.data["formas_pagamento"])

    def test_patch_sem_autenticacao_e_bloqueado(self):
        response = self.client.patch(
            self.url,
            {"nome_loja": "Outra Loja"},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_patch_funcionario_e_bloqueado(self):
        usuario = get_user_model().objects.create_user(
            username="funcionario",
            password="teste123",
        )
        self.client.force_authenticate(usuario)

        response = self.client.patch(
            self.url,
            {"nome_loja": "Outra Loja"},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_patch_organizador_e_permitido(self):
        usuario = get_user_model().objects.create_user(
            username="organizador",
            password="teste123",
            is_staff=True,
        )
        self.client.force_authenticate(usuario)

        response = self.client.patch(
            self.url,
            {"nome_loja": "Loja Atualizada"},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["nome_loja"], "Loja Atualizada")

    def test_calculo_respeita_maximo_de_parcelas(self):
        configuracao = ConfiguracaoLoja.carregar()
        configuracao.maximo_parcelas = 4
        configuracao.valor_minimo_parcela = Decimal("0.00")
        configuracao.save()

        parcelas = configuracao.calcular_parcelas(Decimal("100.00"))

        self.assertEqual(len(parcelas), 4)
        self.assertEqual(parcelas[-1]["numero"], 4)
        self.assertEqual(parcelas[-1]["valor"], "25.00")

    def test_calculo_respeita_valor_minimo(self):
        configuracao = ConfiguracaoLoja.carregar()
        configuracao.maximo_parcelas = 6
        configuracao.valor_minimo_parcela = Decimal("30.00")
        configuracao.save()

        parcelas = configuracao.calcular_parcelas(Decimal("100.00"))

        self.assertEqual(len(parcelas), 3)

    def test_produto_expoe_opcoes_de_parcelamento(self):
        configuracao = ConfiguracaoLoja.carregar()
        configuracao.maximo_parcelas = 4
        configuracao.valor_minimo_parcela = Decimal("0.00")
        configuracao.save()

        categoria = Categoria.objects.create(
            name="Camisetas",
            slug="camisetas",
        )
        tipo = TipoProduto.objects.create(
            name="Camiseta",
            slug="camiseta",
        )
        produto = Produto.objects.create(
            category=categoria,
            productype=tipo,
            name="Camiseta Preta",
            slug="camiseta-preta",
            price=Decimal("100.00"),
        )

        dados = ProductSerializer(produto).data

        self.assertEqual(len(dados["installment_options"]), 4)