from rest_framework import serializers
from loja.models import ProductType

class ProductTypeSerializer(serializers.ModelSerializer):

    class Meta:
        model = ProductType
        fields = ('name', 'slug')