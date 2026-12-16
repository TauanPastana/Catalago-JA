# serializers/product.py
from rest_framework import serializers
from ..models import Produto, Size, Cor
from .product_image import ProductImageSerializer
from .producttype import ProductTypeSerializer
from .category import CategorySerializer
from .brand import BrandSerializer

class SizeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Size
        fields = ['name']

class ColorSerializer(serializers.ModelSerializer):
    class Meta:
        model = Cor
        fields = ['name', 'hex']

class ProductSerializer(serializers.ModelSerializer):
    images = ProductImageSerializer(many=True, read_only=True)
    
    # Retorna nomes, não IDs
    available_sizes = SizeSerializer(many=True, read_only=True)
    available_colors = ColorSerializer(many=True, read_only=True)
    category = CategorySerializer( read_only=True)
    productype = ProductTypeSerializer( read_only=True)
    brand = BrandSerializer(read_only=True)

    class Meta:
        model = Produto
        fields = [
            'id', 'name', 'slug', 'description','category', 'brand','productype', 'price',
            'available_colors', 'available_sizes',
            'is_active', 'is_featured', 'created_at',
            'images'
        ]