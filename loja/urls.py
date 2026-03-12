from django.urls import path 
from .views import CategoryAPIview

app_name = 'loja'

urlpatterns = [
    path('/categoria', CategoryAPIview.as_view(), name="categoria" )
]