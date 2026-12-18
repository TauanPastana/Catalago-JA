from django.db.models import Count, Q
from rest_framework.response import Response
from rest_framework.views import APIView

from loja.models import Categoria
from loja.serializers import CategoryListSerializer


class CategoryAPIview(APIView):
    def get(self, request):
        categorias = Categoria.objects.annotate(
            active_products_count=Count(
                "products",
                filter=Q(products__is_active=True),
                distinct=True,
            )
        )

        if request.query_params.get("com_produtos") in ["true", "1"]:
            categorias = categorias.filter(
                active_products_count__gt=0
            )

        serializer = CategoryListSerializer(
            categorias,
            many=True,
            context={"request": request},
        )
        return Response(serializer.data)