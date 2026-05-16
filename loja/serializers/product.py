from rest_framework import serializers
from loja.models import Product
from .product_image import ProductImageSerializer

class ProductSerializer(serializers.ModelSerializer):
    images = ProductImageSerializer(many=True, read_only=True)

    class Meta:
        model = Product
        fields = [
            "id",
            "name",
            "slug",
            "description",
            "price",    
            "available_colors",
            "available_sizes",
            "is_active",
            "is_featured",
            "created_at",
            "images",
        ]

class NewProductSerializer(serializers.ModelSerializer):

    class Meta:
        model = Product
        fields = ('__all__')

