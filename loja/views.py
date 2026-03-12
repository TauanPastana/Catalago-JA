from rest_framework.views import APIView
from rest_framework.response import Response

from .models import Category
from . serializers import CategorySerializer

class CategoryAPIview(APIView):
    def get(self, request):
        categorias = Category.objects.all()
        serializer = CategorySerializer(categorias, many=True)
        return Response(serializer.data)
