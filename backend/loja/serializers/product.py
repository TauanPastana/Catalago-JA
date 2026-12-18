from rest_framework import serializers

from ..models import ConfiguracaoLoja, Cor, Produto, Size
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

    current_price = serializers.DecimalField(
        max_digits=10,
        decimal_places=2,
        read_only=True,
    )
    is_on_sale = serializers.BooleanField(read_only=True)
    discount_percentage = serializers.IntegerField(read_only=True)
    installment_options = serializers.SerializerMethodField()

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
            "promotional_price",
            "promotion_start",
            "promotion_end",
            "current_price",
            "is_on_sale",
            "discount_percentage",
            "installment_options",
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

    def get_installment_options(self, obj):
        configuracao = ConfiguracaoLoja.objects.filter(pk=1).first()

        if not configuracao:
            return []

        return configuracao.calcular_parcelas(obj.current_price)