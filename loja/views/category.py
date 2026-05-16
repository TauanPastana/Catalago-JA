from rest_framework.views import APIView
from rest_framework.response import Response

from loja.serializers import CategorySerializer
from loja.models import Category

class CategoryAPIview(APIView):
    def get(self, request):
        categorias = Category.objects.all()
        serializer = CategorySerializer(categorias, many=True)
        return Response(serializer.data)