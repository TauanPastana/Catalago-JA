from django.urls import path 
from .views import (
    BrandAPIview,
    CategoryAPIview,
    ConfiguracaoLojaAPIView,
    MeAPIView,
    NewsProductAPIview,
    ProductAPIview,
    ProductDetailAPIview,
    ProductTypeAPIView,
)


app_name = 'loja'

urlpatterns = [
    path("categorias", CategoryAPIview.as_view(), name="categoria"),
    path("marcas", BrandAPIview.as_view(), name="marcas"),
    path("produtos", ProductAPIview.as_view(), name="produtos"),
    path(
        "produtos/novidades",
        NewsProductAPIview.as_view(),
        name="NewsProdutos",
    ),
    path(
        "produtos/<slug:slug>",
        ProductDetailAPIview.as_view(),
        name="produto-detalhe",
    ),
    path("tipos", ProductTypeAPIView.as_view(), name="tipos"),
    path(
    "configuracoes",
    ConfiguracaoLojaAPIView.as_view(),
    name="configuracoes",
    ),
    path("auth/me", MeAPIView.as_view(), name="auth-me"),
]