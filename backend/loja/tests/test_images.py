import tempfile

from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from rest_framework.test import APITestCase

from loja.models import Categoria, ImagemProduto, Produto, TipoProduto


@override_settings(MEDIA_ROOT=tempfile.mkdtemp())
class ProductImageTest(APITestCase):
    def setUp(self):
        categoria = Categoria.objects.create(
            name="Feminino",
            slug="feminino",
        )
        tipo = TipoProduto.objects.create(
            name="Camiseta",
            slug="camiseta",
        )
        self.produto = Produto.objects.create(
            category=categoria,
            productype=tipo,
            name="Camiseta Teste",
            slug="camiseta-teste",
            price="99.90",
        )

    def criar_imagem(self, nome="foto.jpg"):
        return ImagemProduto.objects.create(
            product=self.produto,
            image=SimpleUploadedFile(
                nome,
                b"conteudo-fake",
                content_type="image/jpeg",
            ),
            alt_text="Camiseta teste",
        )

    def test_caminho_usa_slug_e_nome_unico(self):
        imagem = self.criar_imagem()

        self.assertTrue(
            imagem.image.name.startswith("products/camiseta-teste/")
        )
        self.assertTrue(imagem.image.name.endswith(".jpg"))

    def test_imagens_com_mesmo_nome_nao_se_sobrescrevem(self):
        imagem_1 = self.criar_imagem()
        imagem_2 = self.criar_imagem()

        self.assertNotEqual(imagem_1.image.name, imagem_2.image.name)

    def test_primeira_imagem_vira_principal(self):
        imagem = self.criar_imagem()

        self.assertTrue(imagem.is_main)

    def test_nova_principal_desmarca_a_anterior(self):
        imagem_1 = self.criar_imagem()
        imagem_2 = self.criar_imagem()

        imagem_2.is_main = True
        imagem_2.save()

        imagem_1.refresh_from_db()

        self.assertFalse(imagem_1.is_main)
        self.assertTrue(imagem_2.is_main)

    def test_api_retorna_main_image(self):
        self.criar_imagem()

        response = self.client.get(
            "/api/v1/produtos/camiseta-teste"
        )

        self.assertEqual(response.status_code, 200)
        self.assertIsNotNone(response.data["main_image"]) # pyright: ignore[reportAttributeAccessIssue]
        self.assertIn("products/camiseta-teste/", response.data["main_image"]) # type: ignore