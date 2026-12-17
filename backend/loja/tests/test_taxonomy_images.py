import tempfile
from uuid import uuid4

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
        slug = f"nike-{uuid4().hex[:8]}"

        marca = Marca.objects.create(
            name="Nike",
            slug=slug,
        )
        arquivo = SimpleUploadedFile(
            "logo.png",
            b"conteudo-de-teste",
            content_type="image/png",
        )

        marca.logo.save("logo.png", arquivo)

        self.assertRegex(
            marca.logo.name,
            rf"^brands/{slug}/[a-f0-9]{{32}}\.png$",
        )

    def test_serializers_incluem_campo_de_imagem(self):
        marca = Marca.objects.create(
            name="Nike",
            slug=f"nike-{uuid4().hex[:8]}",
        )
        categoria = Categoria.objects.create(
            name="Feminino",
            slug=f"feminino-{uuid4().hex[:8]}",
        )
        tipo = TipoProduto.objects.create(
            name="Bermuda",
            slug=f"bermuda-{uuid4().hex[:8]}",
        )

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