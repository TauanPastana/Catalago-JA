from rest_framework.views import APIView
from rest_framework.response import Response

from loja.serializers import BrandSerializer
from loja.models import Marca

class BrandAPIview(APIView):
    def get(self, request):
        marcas = Marca.objects.all()
        serializer = BrandSerializer(marcas, many=True)
        return Response(serializer.data)