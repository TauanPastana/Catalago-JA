from django.urls import path 
from .views import CategoryAPIview, BrandAPIview

app_name = 'loja'

urlpatterns = [
    path('/categoria', CategoryAPIview.as_view(), name="categoria" ),
    path('/marcas', BrandAPIview.as_view(), name='marcas')
]