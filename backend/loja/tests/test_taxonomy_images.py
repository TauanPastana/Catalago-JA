import tempfile

from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from rest_framework.test import APITestCase

from loja.models import Categoria, Marca, TipoProduto
from loja.serializers.brand import BrandSerializer
from loja.serializers.category import CategorySerializer
from loja.serializers.producttype import ProductTypeSerializer


@override_settings(MEDIA_ROOT=tempfile.mkdtemp())
class TaxonomyImageTests(APITestCase):
    def test_logo_de_marca_usa_uuid_no_caminho(self):
        marca = Marca.objects.create(name="Nike", slug="nike")
        arquivo = SimpleUploadedFile(
            "logo.png",
            b"conteudo-de-teste",
            content_type="image/png",
        )

        marca.logo.save("logo.png", arquivo)

        self.assertRegex(
            marca.logo.name,
            r"^brands/nike/[a-f0-9]{32}\.png$",
        )

    def test_serializers_incluem_campo_de_imagem(self):
        marca = Marca.objects.create(name="Nike", slug="nike")
        categoria = Categoria.objects.create(name="Feminino", slug="feminino")
        tipo = TipoProduto.objects.create(name="Bermuda", slug="bermuda")

        self.assertIn("logo", BrandSerializer(marca).data)
        self.assertIn("image", CategorySerializer(categoria).data)
        self.assertIn("image", ProductTypeSerializer(tipo).data)

    def test_endpoints_continuam_respondendo(self):
        for url in (
            "/api/v1/marcas",
            "/api/v1/categorias",
            "/api/v1/tipos",
        ):
            with self.subTest(url=url):
                self.assertEqual(self.client.get(url).status_code, 200)