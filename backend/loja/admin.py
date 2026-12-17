# admin.py
from django.contrib import admin
from django.utils.safestring import mark_safe  # IMPORTANTE

from .models import (
    Categoria,
    Marca,
    Produto,
    ImagemProduto,
    Cor,
    Size,
    TipoProduto,
)


class ProductImageInline(admin.TabularInline):
    model = ImagemProduto
    extra = 1
    readonly_fields = ("image_preview",)  # campo só leitura
    fields = ("image", "image_preview", "alt_text", "is_main", "order")  # ordem das colunas

    def image_preview(self, obj):
        if obj.image:
            return mark_safe(
                f'<img src="{obj.image.url}" style="max-height: 120px; max-width: 120px; object-fit: contain;" />'
            )
        return "Sem imagem"

    image_preview.short_description = "Preview"  # título da coluna no admin

class TaxonomyImagePreviewMixin:
    @admin.display(description="Preview")
    def image_preview(self, obj):
        image = getattr(obj, "logo", None) or getattr(obj, "image", None)

        if not image:
            return "Sem imagem"

        return mark_safe(
            f'<img src="{image.url}" '
            'style="max-height: 60px; max-width: 60px; object-fit: contain;" />'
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
        "is_active",
        "is_featured",
        "created_at",
    )
    list_filter = ("category", "brand", "is_active", "is_featured")
    search_fields = ("name", "description")
    prepopulated_fields = {"slug": ("name",)}
    inlines = [ProductImageInline]


@admin.register(Cor)
class ColorAdmin(admin.ModelAdmin):
    list_display = ("name", "hex")


@admin.register(Size)
class SizeAdmin(admin.ModelAdmin):
    list_display = ["name"]


