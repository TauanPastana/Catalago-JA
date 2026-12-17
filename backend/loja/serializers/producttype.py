from rest_framework import serializers

from loja.models import TipoProduto


class ProductTypeSerializer(serializers.ModelSerializer):
    class Meta:
        model = TipoProduto
        fields = ("name", "slug", "image")