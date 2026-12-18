from decimal import Decimal, InvalidOperation

from django.db.models import Case, DecimalField, F, Q, When
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView

from loja.models import Produto
from loja.pagination import ProductPagination
from loja.serializers import ProductSerializer


ORDENACOES_PERMITIDAS = {
    "padrao": ("-is_featured", "-created_at", "-id"),
    "novidades": ("-created_at", "-id"),
    "menor_preco": ("effective_price", "-created_at", "-id"),
    "maior_preco": ("-effective_price", "-created_at", "-id"),
    "nome": ("name", "id"),
}


def parse_preco(value, campo):
    if value in (None, ""):
        return None

    try:
        numero = Decimal(value)
    except (InvalidOperation, TypeError, ValueError):
        raise ValidationError(
            {campo: "Informe um valor numérico válido."}
        )

    if not numero.is_finite() or numero < 0:
        raise ValidationError(
            {campo: "O valor deve ser maior ou igual a zero."}
        )

    return numero


class ProductAPIview(APIView):
    def get(self, request):
        category = request.query_params.get("category")
        brand = request.query_params.get("brand")
        product_type = request.query_params.get("tipo")
        size = request.query_params.get("tamanho")
        color = request.query_params.get("cor")
        featured = request.query_params.get("destaque")
        promocao = request.query_params.get("promocao")
        search = request.query_params.get("busca")

        preco_min = parse_preco(
            request.query_params.get("preco_min"),
            "preco_min",
        )
        preco_max = parse_preco(
            request.query_params.get("preco_max"),
            "preco_max",
        )

        if (
            preco_min is not None
            and preco_max is not None
            and preco_min > preco_max
        ):
            raise ValidationError(
                {
                    "preco_min": (
                        "O preço mínimo não pode ser maior que o preço máximo."
                    )
                }
            )

        ordenar = request.query_params.get("ordenar") or "novidades"

        if ordenar not in ORDENACOES_PERMITIDAS:
            opcoes = ", ".join(ORDENACOES_PERMITIDAS)
            raise ValidationError(
                {
                    "ordenar": (
                        f"Opção inválida. Use uma destas: {opcoes}."
                    )
                }
            )

        hoje = timezone.localdate()

        produtos = (
            Produto.objects.filter(is_active=True)
            .select_related("category", "brand", "productype")
            .prefetch_related(
                "images",
                "available_colors",
                "available_sizes",
            )
        )

        if category and category != "all":
            produtos = produtos.filter(category__slug=category)

        if brand and brand != "all":
            produtos = produtos.filter(brand__slug=brand)

        if product_type and product_type != "all":
            produtos = produtos.filter(productype__slug=product_type)

        if size and size != "all":
            produtos = produtos.filter(
                available_sizes__name__iexact=size
            )

        if color and color != "all":
            produtos = produtos.filter(
                available_colors__name__iexact=color
            )

        if featured in ["true", "1"]:
            produtos = produtos.filter(is_featured=True)

        if promocao in ["true", "1"]:
            produtos = produtos.filter(
                promotional_price__isnull=False,
                promotion_start__lte=hoje,
                promotion_end__gte=hoje,
                promotional_price__lt=F("price"),
            )

        if search:
            produtos = produtos.filter(
                Q(name__icontains=search)
                | Q(description__icontains=search)
            )

        produtos = produtos.annotate(
            effective_price=Case(
                When(
                    promotional_price__isnull=False,
                    promotion_start__lte=hoje,
                    promotion_end__gte=hoje,
                    then=F("promotional_price"),
                ),
                default=F("price"),
                output_field=DecimalField(
                    max_digits=10,
                    decimal_places=2,
                ),
            )
        )

        if preco_min is not None:
            produtos = produtos.filter(
                effective_price__gte=preco_min
            )

        if preco_max is not None:
            produtos = produtos.filter(
                effective_price__lte=preco_max
            )

        if size or color:
            produtos = produtos.distinct()

        produtos = produtos.order_by(
            *ORDENACOES_PERMITIDAS[ordenar]
        )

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
                "category",
                "brand",
                "productype",
            ).prefetch_related(
                "images",
                "available_colors",
                "available_sizes",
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
            .prefetch_related(
                "images",
                "available_colors",
                "available_sizes",
            )
            .order_by("-created_at", "-id")[:10]
        )

        serializer = ProductSerializer(
            produtos,
            many=True,
            context={"request": request},
        )
        return Response(serializer.data)