from django.urls import path 
from .views import CategoryAPIview, BrandAPIview, ProductAPIview, NewsProductAPIview, ProductTypeAPIView


app_name = 'loja'

urlpatterns = [
    path('categorias', CategoryAPIview.as_view(), name="categoria" ),
    path('marcas', BrandAPIview.as_view(), name='marcas'),
    path('produtos', ProductAPIview.as_view(), name='produtos'),
    path('produtos/novidades', NewsProductAPIview.as_view(), name='NewsProdutos'),
    path('tipos', ProductTypeAPIView.as_view(), name="tipos" )
]