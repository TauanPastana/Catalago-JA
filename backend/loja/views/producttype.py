from rest_framework.views import APIView
from rest_framework.response import Response

from loja.serializers import ProductTypeSerializer
from loja.models import ProductType

class ProductTypeAPIView(APIView):
    def get(self, request):
        types = ProductType.objects.all()
        serializar = ProductTypeSerializer(types, many=True)
        return Response(serializar.data)