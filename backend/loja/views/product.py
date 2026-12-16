from rest_framework.views import APIView
from rest_framework.response import Response 
from django.db.models import Q
from django.shortcuts import get_object_or_404

from loja.serializers import ProductSerializer
from loja.models import Produto

from loja.pagination import ProductPagination

class ProductAPIview(APIView):
    def get(self, request):
        category = request.query_params.get("category")
        brand = request.query_params.get("brand")
        product_type = request.query_params.get("tipo")
        size = request.query_params.get("tamanho")
        color = request.query_params.get("cor")
        featured = request.query_params.get("destaque")
        search = request.query_params.get("busca")

        produtos = (
            Produto.objects.filter(is_active=True)
            .select_related("category", "brand", "productype")
            .prefetch_related("images", "available_colors", "available_sizes")
        )

        if category and category != "all":
            produtos = produtos.filter(category__slug=category)

        if brand and brand != "all":
            produtos = produtos.filter(brand__slug=brand)

        if product_type and product_type != "all":
            produtos = produtos.filter(productype__slug=product_type)

        if size and size != "all":
            produtos = produtos.filter(available_sizes__name__iexact=size)

        if color and color != "all":
            produtos = produtos.filter(available_colors__name__iexact=color)

        if featured in ["true", "1"]:
            produtos = produtos.filter(is_featured=True)

        if search:
            produtos = produtos.filter(
                Q(name__icontains=search) | Q(description__icontains=search)
            )

        if size or color:
            produtos = produtos.distinct()

        paginator = ProductPagination()
        produtos_paginados = paginator.paginate_queryset(
            produtos,
            request,
            view=self,
        )

        serializer = ProductSerializer(
            produtos_paginados,
            many=True,
            context={"request": request},
        )
        return paginator.get_paginated_response(serializer.data)

class ProductDetailAPIview(APIView):
    def get(self, request, slug):
        produto = get_object_or_404(
            Produto.objects.select_related(
                "category", "brand", "productype"
            ).prefetch_related(
                "images", "available_colors", "available_sizes"
            ),
            slug=slug,
            is_active=True,
        )

        serializer = ProductSerializer(
            produto,
            context={"request": request},
        )
        return Response(serializer.data)

class NewsProductAPIview(APIView):
    def get(self, request):
        produtos = (
            Produto.objects.filter(is_active=True)
            .select_related("category", "brand", "productype")
            .prefetch_related("images", "available_colors", "available_sizes")
            .order_by("-created_at")[:10]
        )

        serializer = ProductSerializer(
            produtos,
            many=True,
            context={"request": request},
        )
        return Response(serializer.data)
