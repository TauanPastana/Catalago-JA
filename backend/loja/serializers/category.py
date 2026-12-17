from rest_framework import serializers

from loja.models import Categoria


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Categoria
        fields = ("name", "slug", "image")