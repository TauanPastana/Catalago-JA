# serializers/product.py
from rest_framework import serializers
from ..models import Product, Size, Color
from .product_image import ProductImageSerializer
from .producttype import ProductTypeSerializer
from .category import CategorySerializer

class SizeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Size
        fields = ['name']

class ColorSerializer(serializers.ModelSerializer):
    class Meta:
        model = Color
        fields = ['name', 'hex']

class ProductSerializer(serializers.ModelSerializer):
    images = ProductImageSerializer(many=True, read_only=True)
    
    # Retorna nomes, não IDs
    available_sizes = SizeSerializer(many=True, read_only=True)
    available_colors = ColorSerializer(many=True, read_only=True)
    category = CategorySerializer( read_only=True)
    productype = ProductTypeSerializer( read_only=True)

    class Meta:
        model = Product
        fields = [
            'id', 'name', 'slug', 'description','category','productype', 'price',
            'available_colors', 'available_sizes',
            'is_active', 'is_featured', 'created_at',
            'images'
        ]