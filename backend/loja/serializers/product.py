from rest_framework import serializers

from ..models import Cor, Produto, Size
from .brand import BrandSerializer
from .category import CategorySerializer
from .product_image import ProductImageSerializer
from .producttype import ProductTypeSerializer


class SizeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Size
        fields = ["name"]


class ColorSerializer(serializers.ModelSerializer):
    class Meta:
        model = Cor
        fields = ["name", "hex"]


class ProductSerializer(serializers.ModelSerializer):
    images = ProductImageSerializer(many=True, read_only=True)
    main_image = serializers.SerializerMethodField()

    available_sizes = SizeSerializer(many=True, read_only=True)
    available_colors = ColorSerializer(many=True, read_only=True)
    category = CategorySerializer(read_only=True)
    productype = ProductTypeSerializer(read_only=True)
    brand = BrandSerializer(read_only=True)

    class Meta:
        model = Produto
        fields = [
            "id",
            "name",
            "slug",
            "description",
            "category",
            "brand",
            "productype",
            "price",
            "available_colors",
            "available_sizes",
            "is_active",
            "is_featured",
            "created_at",
            "main_image",
            "images",
        ]

    def validate_price(self, value):
        if value <= 0:
            raise serializers.ValidationError(
                "O preço deve ser maior que zero."
            )
        return value

    def get_main_image(self, obj):
        imagens = list(obj.images.all())

        if not imagens:
            return None

        imagem_principal = next(
            (imagem for imagem in imagens if imagem.is_main),
            imagens[0],
        )

        url = imagem_principal.image.url
        request = self.context.get("request")

        if request:
            return request.build_absolute_uri(url)

        return url