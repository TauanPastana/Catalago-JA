from rest_framework.views import APIView
from rest_framework.response import Response

from .models import Category, Brand
from . serializers import CategorySerializer, BrandSerializer

class CategoryAPIview(APIView):
    def get(self, request):
        categorias = Category.objects.all()
        serializer = CategorySerializer(categorias, many=True)
        return Response(serializer.data)
    
class BrandAPIview(APIView):
    def get(self, request):
        marcas = Brand.objects.all()
        serializer = BrandSerializer(marcas, many=True)
        return Response(serializer.data)
