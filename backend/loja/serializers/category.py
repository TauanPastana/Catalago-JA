from rest_framework import serializers

from loja.models import Categoria


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Categoria
        fields = ("name", "slug", "image")


class CategoryListSerializer(CategorySerializer):
    active_products_count = serializers.IntegerField(read_only=True)

    class Meta(CategorySerializer.Meta):
        fields = (*CategorySerializer.Meta.fields, "active_products_count")