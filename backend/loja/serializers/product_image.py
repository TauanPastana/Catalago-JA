# serializers/product_image.py
from rest_framework import serializers
from ..models import ProductImage

class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ["image", "is_main", "order"]
