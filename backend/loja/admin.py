# admin.py
from django.contrib import admin
from django.utils.safestring import mark_safe

from .models import (
    Categoria,
    ConfiguracaoLoja,
    Cor,
    GrupoTamanho,
    ImagemProduto,
    Marca,
    Produto,
    Size,
    TipoProduto,
    WhatsappAtendimento,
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
    filter_horizontal = ("available_colors", "available_sizes")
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


class SizeInline(admin.TabularInline):
    model = Size
    extra = 1
    fields = ("name", "ordem")
    ordering = ("ordem", "name")


@admin.register(GrupoTamanho)
class SizeGroupAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "ordem")
    list_editable = ("ordem",)
    prepopulated_fields = {"slug": ("name",)}
    inlines = [SizeInline]


@admin.register(Size)
class SizeAdmin(admin.ModelAdmin):
    list_display = ("name", "grupo", "ordem")
    list_editable = ("ordem",)
    list_filter = ("grupo",)
    search_fields = ("name",)


class WhatsappAtendimentoInline(admin.TabularInline):
    model = WhatsappAtendimento
    extra = 1
    fields = ("nome", "numero", "setor", "ativo", "ordem")


@admin.register(ConfiguracaoLoja)
class ConfiguracaoLojaAdmin(admin.ModelAdmin):
    list_display = (
        "nome_loja",
        "whatsapp_pedidos",
        "atualizado_em",
    )
    readonly_fields = (
        "logo_preview",
        "atualizado_em",
    )
    inlines = [WhatsappAtendimentoInline]

    fieldsets = (
        (
            "Identidade da loja",
            {
                "fields": (
                    "nome_loja",
                    "logo",
                    "logo_preview",
                    "descricao",
                    "documento",
                )
            },
        ),
        (
            "Contato e localização",
            {
                "fields": (
                    "whatsapp_pedidos",
                    "email",
                    "instagram",
                    "endereco",
                    "horario_atendimento",
                )
            },
        ),
        (
            "Pedido e atendimento",
            {
                "fields": (
                    "mensagem_inicial_pedido",
                    "retirada_habilitada",
                    "instrucoes_retirada",
                    "entrega_habilitada",
                    "observacoes_entrega",
                )
            },
        ),
        (
            "Pagamento",
            {
                "fields": (
                    "aceita_cartao_credito",
                    "aceita_cartao_debito",
                    "aceita_pix",
                    "aceita_dinheiro",
                    "maximo_parcelas",
                    "parcelamento_sem_juros",
                    "valor_minimo_parcela",
                    "observacoes_pagamento",
                )
            },
        ),
        (
            "Controle",
            {
                "fields": ("atualizado_em",),
            },
        ),
    )

    @admin.display(description="Preview do logo")
    def logo_preview(self, obj):
        if not obj.logo:
            return "Sem logo"

        return mark_safe(
            f'<img src="{obj.logo.url}" '
            'style="max-height: 80px; max-width: 80px; '
            'object-fit: contain;" />'
        )

    def has_add_permission(self, request):
        if ConfiguracaoLoja.objects.exists():
            return False
        return super().has_add_permission(request)

    def has_delete_permission(self, request, obj=None):
        return False