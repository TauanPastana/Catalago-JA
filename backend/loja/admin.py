# admin.py
from django.contrib import admin
from django.utils.safestring import mark_safe

from .models import (
    Categoria,
    Cor,
    ImagemProduto,
    Marca,
    Produto,
    Size,
    TipoProduto,
)


class ProductImageInline(admin.TabularInline):
    model = ImagemProduto
    extra = 1
    readonly_fields = ("image_preview",)
    fields = ("image", "image_preview", "alt_text", "is_main", "order")

    def image_preview(self, obj):
        if obj.image:
            return mark_safe(
                f'<img src="{obj.image.url}" '
                'style="max-height: 120px; max-width: 120px; '
                'object-fit: contain;" />'
            )
        return "Sem imagem"

    image_preview.short_description = "Preview"


class TaxonomyImagePreviewMixin:
    @admin.display(description="Preview")
    def image_preview(self, obj):
        image = getattr(obj, "logo", None) or getattr(obj, "image", None)

        if not image:
            return "Sem imagem"

        return mark_safe(
            f'<img src="{image.url}" '
            'style="max-height: 60px; max-width: 60px; '
            'object-fit: contain;" />'
        )


@admin.register(Categoria)
class CategoryAdmin(TaxonomyImagePreviewMixin, admin.ModelAdmin):
    list_display = ("image_preview", "name", "slug")
    fields = ("name", "slug", "image", "image_preview")
    readonly_fields = ("image_preview",)
    prepopulated_fields = {"slug": ("name",)}


@admin.register(Marca)
class BrandAdmin(TaxonomyImagePreviewMixin, admin.ModelAdmin):
    list_display = ("image_preview", "name", "slug")
    fields = ("name", "slug", "logo", "image_preview")
    readonly_fields = ("image_preview",)
    prepopulated_fields = {"slug": ("name",)}


@admin.register(TipoProduto)
class ProductTypeAdmin(TaxonomyImagePreviewMixin, admin.ModelAdmin):
    list_display = ("image_preview", "name", "slug")
    fields = ("name", "slug", "image", "image_preview")
    readonly_fields = ("image_preview",)
    prepopulated_fields = {"slug": ("name",)}


@admin.register(Produto)
class ProductAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "category",
        "brand",
        "price",
        "current_price_display",
        "is_on_sale_display",
        "is_active",
        "is_featured",
        "created_at",
    )
    list_filter = ("category", "brand", "is_active", "is_featured")
    search_fields = ("name", "description")
    prepopulated_fields = {"slug": ("name",)}
    inlines = [ProductImageInline]
    readonly_fields = (
        "current_price_display",
        "is_on_sale_display",
    )

    @admin.display(description="Preço atual")
    def current_price_display(self, obj):
        return obj.current_price

    @admin.display(boolean=True, description="Em promoção")
    def is_on_sale_display(self, obj):
        return obj.is_on_sale


@admin.register(Cor)
class ColorAdmin(admin.ModelAdmin):
    list_display = ("name", "hex")


@admin.register(Size)
class SizeAdmin(admin.ModelAdmin):
    list_display = ["name"]