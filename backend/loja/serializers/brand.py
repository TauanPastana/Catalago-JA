from rest_framework import serializers

from loja.models import Marca


class BrandSerializer(serializers.ModelSerializer):
    class Meta:
        model = Marca
        fields = ("name", "slug", "logo")


class BrandListSerializer(BrandSerializer):
    active_products_count = serializers.IntegerField(read_only=True)

    class Meta(BrandSerializer.Meta):
        fields = (*BrandSerializer.Meta.fields, "active_products_count")