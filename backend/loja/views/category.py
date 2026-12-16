from rest_framework.views import APIView
from rest_framework.response import Response

from loja.serializers import CategorySerializer
from loja.models import Categoria

class CategoryAPIview(APIView):
    def get(self, request):
        categorias = Categoria.objects.all()
        serializer = CategorySerializer(categorias, many=True)
        return Response(serializer.data)