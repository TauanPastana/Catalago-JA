from rest_framework.views import APIView
from rest_framework.response import Response

from loja.serializers import ProductSerializer
from loja.models import Product

class ProductAPIview(APIView):
    def get(self, request):
        produtos = Product.objects.all()[:10]
        serializer = ProductSerializer(produtos, many=True, context={'request': request})
        return Response(serializer.data)

class NewsProductAPIview(APIView):
    def get(self, request):
        produtos = Product.objects.filter(is_active=True).order_by('-created_at')[:10]
        serializer = ProductSerializer(produtos, many=True)
        return Response(serializer.data)
