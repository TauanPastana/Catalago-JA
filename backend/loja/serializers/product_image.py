# serializers/product_image.py
from rest_framework import serializers
from ..models import ImagemProduto

class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ImagemProduto
        fields = ["image", "is_main", "order"]
