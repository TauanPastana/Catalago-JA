from rest_framework.views import APIView
from rest_framework.response import Response 


from loja.serializers import ProductSerializer
from loja.models import Produto

class ProductAPIview(APIView):
    def get(self, request):
        category = request.query_params.get('category')
        brand = request.query_params.get('brand')

        produtos = Produto.objects.all()

        if category and category != 'all':
            produtos = produtos.filter(category__slug=category)

        if brand and brand != 'all':
            produtos = produtos.filter(brand__slug=brand)

        serializer = ProductSerializer(
            produtos,
            many=True,
            context={'request': request}
        )
        return Response(serializer.data)

class NewsProductAPIview(APIView):
    def get(self, request):
        produtos = Produto.objects.filter(is_active=True).order_by('-created_at')[:10].prefetch_related('images')
        serializer = ProductSerializer(produtos, many=True)
        return Response(serializer.data)
