from rest_framework import serializers

from loja.models import TipoProduto


class ProductTypeSerializer(serializers.ModelSerializer):
    class Meta:
        model = TipoProduto
        fields = ("name", "slug", "image")


class ProductTypeListSerializer(ProductTypeSerializer):
    active_products_count = serializers.IntegerField(read_only=True)

    class Meta(ProductTypeSerializer.Meta):
        fields = (
            *ProductTypeSerializer.Meta.fields,
            "active_products_count",
        )