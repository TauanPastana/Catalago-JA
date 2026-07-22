# admin.py
from django.contrib import admin
from django.utils.safestring import mark_safe  # IMPORTANTE

from .models import (
    Category,
    Brand,
    Product,
    ProductImage,
    Color,
    Size,
    ProductType,
)


class ProductImageInline(admin.TabularInline):
    model = ProductImage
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


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "slug")
    prepopulated_fields = {"slug": ("name",)}


@admin.register(Brand)
class BrandAdmin(admin.ModelAdmin):
    list_display = ("name", "slug")
    prepopulated_fields = {"slug": ("name",)}


@admin.register(Product)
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


@admin.register(Color)
class ColorAdmin(admin.ModelAdmin):
    list_display = ("name", "hex")


@admin.register(Size)
class SizeAdmin(admin.ModelAdmin):
    list_display = ["name"]


@admin.register(ProductType)
class ProductTypeAdmin(admin.ModelAdmin):
    list_display = ["name"]
    prepopulated_fields = {"slug": ("name",)}