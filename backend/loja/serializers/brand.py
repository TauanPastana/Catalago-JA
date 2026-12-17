from rest_framework import serializers

from loja.models import Marca


class BrandSerializer(serializers.ModelSerializer):
    class Meta:
        model = Marca
        fields = ("name", "slug", "logo")