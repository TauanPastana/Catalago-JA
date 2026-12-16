from django.test import TestCase
from django.urls import resolve
from django.urls import reverse
from ..views import *


class FoundFunctionURL(TestCase):
    # Essa classe de teste tem como objetivo encontrar a função que uma url utiliza e verificar se é a mesma que deveria ser chamado
    def test_resolver_produtos(self):
        found = resolve('/api/v1/produtos')
        self.assertEqual(found.func.view_class, ProductAPIview)
    def test_resolver_categoria(self):
        found = resolve('/api/v1/categorias')
        self.assertEqual(found.func.view_class, CategoryAPIview)
    def test_resolver_marca(self):
        found = resolve('/api/v1/marcas')
        self.assertEqual(found.func.view_class, BrandAPIview)
    def test_resolver_tipo(self):
        found = resolve('/api/v1/tipos')
        self.assertEqual(found.func.view_class, ProductTypeAPIView)

class EndpointEquals(TestCase):
    # Essa classe tem como objetivo verificar se os endpoints estão no padrão definido
    def test_endpoint_produtos(self):
        found = reverse('loja:produtos')
        self.assertEqual(found, '/api/v1/produtos')

    def test_endpoint_categoria(self):
        found = reverse('loja:categoria')
        self.assertEqual(found, '/api/v1/categorias')

    def test_endpoint_marcas(self):
        found = reverse('loja:marcas')
        self.assertEqual(found, '/api/v1/marcas')

    def test_endpoint_tipos(self):
        found = reverse('loja:tipos')
        self.assertEqual(found, '/api/v1/tipos')

    def test_endpoint_newsprodutos(self):
        found = reverse('loja:NewsProdutos')
        self.assertEqual(found, '/api/v1/produtos/novidades')

