from decimal import Decimal
from pathlib import Path
from uuid import uuid4

from django.core.exceptions import ValidationError
from django.core.validators import FileExtensionValidator, MinValueValidator
from django.db import models
from django.utils import timezone


TAXONOMY_IMAGE_EXTENSIONS = ["jpg", "jpeg", "png", "webp"]
TAXONOMY_IMAGE_MAX_SIZE = 2 * 1024 * 1024


def validate_taxonomy_image_size(image):
    if image.size > TAXONOMY_IMAGE_MAX_SIZE:
        raise ValidationError("A imagem deve ter no máximo 2 MB.")


TAXONOMY_IMAGE_VALIDATORS = [
    FileExtensionValidator(allowed_extensions=TAXONOMY_IMAGE_EXTENSIONS),
    validate_taxonomy_image_size,
]


def taxonomy_image_path(instance, filename, folder):
    extension = Path(filename).suffix.lower()
    slug = instance.slug or "sem-slug"
    return f"{folder}/{slug}/{uuid4().hex}{extension}"


def brand_logo_path(instance, filename):
    return taxonomy_image_path(instance, filename, "brands")


def category_image_path(instance, filename):
    return taxonomy_image_path(instance, filename, "categories")


def product_type_image_path(instance, filename):
    return taxonomy_image_path(instance, filename, "product-types")


class Categoria(models.Model):
    name = models.CharField(max_length=50)
    slug = models.SlugField(max_length=60, unique=True)
    image = models.ImageField(
    upload_to=category_image_path,
    blank=True,
    null=True,
    validators=TAXONOMY_IMAGE_VALIDATORS,
    help_text="Imagem de capa da categoria. Recomendado: 800x600 px.",
)

    class Meta:
        verbose_name = "Categoria"
        verbose_name_plural = "Categorias"
        ordering = ["name"]

    def __str__(self):
        return self.name


class Marca(models.Model):
    name = models.CharField(max_length=100)
    slug = models.SlugField(max_length=120, unique=True)
    logo = models.ImageField(
    upload_to=brand_logo_path,
    blank=True,
    null=True,
    validators=TAXONOMY_IMAGE_VALIDATORS,
    help_text="Logo da marca. Recomendado: 500x500 px.",
)
    class Meta:
        verbose_name = "Marca"
        verbose_name_plural = "Marcas"
        ordering = ["name"]

    def __str__(self):
        return self.name


class Cor(models.Model):
    name = models.CharField(max_length=100, unique=True)
    hex = models.CharField(max_length=7)

    def __str__(self):
        return self.name


class GrupoTamanho(models.Model):
    name = models.CharField(max_length=50, unique=True)
    slug = models.SlugField(max_length=60, unique=True)
    ordem = models.PositiveIntegerField(default=0)

    class Meta:
        verbose_name = "Grupo de tamanhos"
        verbose_name_plural = "Grupos de tamanhos"
        ordering = ["ordem", "name"]

    def __str__(self):
        return self.name


class Size(models.Model):
    grupo = models.ForeignKey(
        GrupoTamanho,
        related_name="sizes",
        on_delete=models.PROTECT,
        null=True,
        blank=True,
    )
    name = models.CharField(max_length=50)
    ordem = models.PositiveIntegerField(default=0)

    class Meta:
        verbose_name = "Tamanho"
        verbose_name_plural = "Tamanhos"
        ordering = ["grupo__ordem", "ordem", "name"]
        constraints = [
            models.UniqueConstraint(
                fields=["grupo", "name"],
                name="unique_size_name_per_group",
            ),
        ]

    def __str__(self):
        if self.grupo:
            return f"{self.name} ({self.grupo.name})"
        return self.name


class TipoProduto(models.Model):
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(unique=True)
    image = models.ImageField(
    upload_to=product_type_image_path,
    blank=True,
    null=True,
    validators=TAXONOMY_IMAGE_VALIDATORS,
    help_text="Imagem ilustrativa do tipo. Recomendado: 500x500 px.",
)

    def __str__(self):
        return self.name


class Produto(models.Model):
    category = models.ForeignKey(
        Categoria,
        related_name="products",
        on_delete=models.PROTECT,
    )
    brand = models.ForeignKey(
        Marca,
        related_name="products",
        on_delete=models.PROTECT,
        null=True,
        blank=True,
    )
    productype = models.ForeignKey(
        TipoProduto,
        related_name="products",
        on_delete=models.PROTECT,
    )

    name = models.CharField(max_length=200)
    slug = models.SlugField(max_length=220, unique=True)
    description = models.TextField(blank=True)

    price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(Decimal("0.01"))],
    )
    promotional_price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[MinValueValidator(Decimal("0.01"))],
        help_text="Preço promocional. Deixe vazio quando não houver promoção.",
    )

    promotion_start = models.DateField(
        null=True,
        blank=True,
        help_text="Primeiro dia em que a promoção fica ativa.",
    )

    promotion_end = models.DateField(
        null=True,
        blank=True,
        help_text="Último dia em que a promoção fica ativa.",
    )

    available_colors = models.ManyToManyField(
        Cor,
        related_name="products",
    )
    available_sizes = models.ManyToManyField(
        Size,
        related_name="products",
    )

    is_active = models.BooleanField(
        default=True,
        help_text="Desmarque para esconder o produto da vitrine",
    )
    is_featured = models.BooleanField(
        default=False,
        help_text="Marcar para aparecer em destaques",
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def clean(self):
        super().clean()

        price = self.price
        promotional_price = self.promotional_price
        promotion_start = self.promotion_start
        promotion_end = self.promotion_end

        tem_algum_campo = (
            promotional_price is not None
            or promotion_start is not None
            or promotion_end is not None
        )

        if not tem_algum_campo:
            return

        if promotional_price is None:
            raise ValidationError(
                {"promotional_price": "Informe o preço promocional."}
            )

        if promotion_start is None:
            raise ValidationError(
                {"promotion_start": "Informe a data de início da promoção."}
            )

        if promotion_end is None:
            raise ValidationError(
                {"promotion_end": "Informe a data de fim da promoção."}
            )

        if promotional_price >= price:
            raise ValidationError(
                {
                    "promotional_price": (
                        "O preço promocional deve ser menor que o preço normal."
                    )
                }
            )

        if promotion_end < promotion_start:
            raise ValidationError(
                {
                    "promotion_end": (
                        "A data final não pode ser anterior à data inicial."
                    )
                }
            )   
    @property
    def is_on_sale(self):
        if (
            self.promotional_price is None
            or self.promotion_start is None
            or self.promotion_end is None
        ):
            return False

        hoje = timezone.localdate()

        return (
            self.promotion_start <= hoje <= self.promotion_end
            and self.promotional_price < self.price
        )

    @property
    def current_price(self):
        if self.is_on_sale and self.promotional_price is not None:
            return self.promotional_price
        return self.price

    @property
    def discount_percentage(self):
        promotional_price = self.promotional_price

        if (
            not self.is_on_sale
            or promotional_price is None
            or self.price <= 0
        ):
            return 0

        desconto = self.price - promotional_price
        return int((desconto / self.price) * 100)

    class Meta:
        verbose_name = "Produto"
        verbose_name_plural = "Produtos"
        ordering = ["-created_at"]

    def __str__(self):
        return self.name


def product_image_path(instance, filename):
    extensao = Path(filename).suffix.lower()
    nome_unico = uuid4().hex
    return f"products/{instance.product.slug}/{nome_unico}{extensao}"


class ImagemProduto(models.Model):
    product = models.ForeignKey(
        Produto,
        related_name="images",
        on_delete=models.CASCADE,
    )
    image = models.ImageField(
        upload_to=product_image_path,
        validators=[
            FileExtensionValidator(
                allowed_extensions=["jpg", "jpeg", "png", "webp"]
            )
        ],
    )
    alt_text = models.CharField(max_length=255, blank=True)
    is_main = models.BooleanField(default=False)
    order = models.PositiveIntegerField(default=0)

    class Meta:
        verbose_name = "Imagem do produto"
        verbose_name_plural = "Imagens do produto"
        ordering = ["order", "id"]

    def clean(self):
        super().clean()

        if self.image and self.image.size > 5 * 1024 * 1024:
            raise ValidationError(
                {"image": "A imagem deve ter no máximo 5 MB."}
            )

    def save(self, *args, **kwargs):
        product = getattr(self, "product", None)

        if product and product.pk:
            imagens_principais = ImagemProduto.objects.filter(
                product=product,
                is_main=True,
            ).exclude(pk=self.pk)

            if self.is_main:
                imagens_principais.update(is_main=False)

            elif not self.pk and not imagens_principais.exists():
                self.is_main = True

        super().save(*args, **kwargs)

    def __str__(self):
        return f"Imagem de {self.product.name}"

def logo_loja_path(instance, filename):
    extensao = Path(filename).suffix.lower()
    return f"loja/logo/{uuid4().hex}{extensao}"


class ConfiguracaoLoja(models.Model):
    nome_loja = models.CharField(
        max_length=100,
        default="Minha Loja",
    )
    logo = models.ImageField(
        upload_to=logo_loja_path,
        blank=True,
        null=True,
        validators=TAXONOMY_IMAGE_VALIDATORS,
        help_text="Logo da loja. Recomendado: 512x512 px.",
    )
    descricao = models.TextField(blank=True)
    documento = models.CharField(
        max_length=18,
        blank=True,
        help_text="CNPJ ou CPF, se desejar exibir.",
    )

    whatsapp_pedidos = models.CharField(
        max_length=20,
        blank=True,
        help_text="Número que recebe os pedidos do carrinho.",
    )
    email = models.EmailField(blank=True)
    instagram = models.CharField(max_length=100, blank=True)
    endereco = models.CharField(max_length=255, blank=True)
    horario_atendimento = models.CharField(max_length=255, blank=True)

    mensagem_inicial_pedido = models.TextField(
        blank=True,
        default="Olá! Vim pelo site e gostaria de fazer um pedido:",
        help_text=(
            "Texto que aparecerá já preenchido na conversa do WhatsApp."
        ),
    )

    retirada_habilitada = models.BooleanField(default=False)
    instrucoes_retirada = models.TextField(blank=True)
    entrega_habilitada = models.BooleanField(default=False)
    observacoes_entrega = models.TextField(blank=True)

    aceita_cartao_credito = models.BooleanField(default=True)
    aceita_cartao_debito = models.BooleanField(default=True)
    aceita_pix = models.BooleanField(default=True)
    aceita_dinheiro = models.BooleanField(default=True)

    maximo_parcelas = models.PositiveIntegerField(
        default=1,
        validators=[MinValueValidator(1)],
    )
    parcelamento_sem_juros = models.BooleanField(default=True)
    valor_minimo_parcela = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=Decimal("0.00"),
        validators=[MinValueValidator(Decimal("0.00"))],
    )
    observacoes_pagamento = models.TextField(blank=True)

    atualizado_em = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Configuração da loja"
        verbose_name_plural = "Configuração da loja"

    def save(self, *args, **kwargs):
        self.pk = 1
        super().save(*args, **kwargs)

    @classmethod
    def carregar(cls):
        configuracao, _ = cls.objects.get_or_create(pk=1)
        return configuracao

    def calcular_parcelas(self, total):
        total = Decimal(total)

        if self.valor_minimo_parcela > 0:
            maximo_por_valor = int(total / self.valor_minimo_parcela)
        else:
            maximo_por_valor = self.maximo_parcelas

        quantidade = min(self.maximo_parcelas, maximo_por_valor)
        quantidade = max(1, quantidade)

        parcelas = []

        for numero in range(1, quantidade + 1):
            valor = (total / numero).quantize(Decimal("0.01"))
            parcelas.append(
                {
                    "numero": numero,
                    "valor": str(valor),
                    "sem_juros": self.parcelamento_sem_juros,
                }
            )

        return parcelas

    def __str__(self):
        return self.nome_loja


class WhatsappAtendimento(models.Model):
    configuracao = models.ForeignKey(
        ConfiguracaoLoja,
        related_name="whatsapps_atendimento",
        on_delete=models.CASCADE,
    )
    nome = models.CharField(
        max_length=50,
        help_text="Exemplo: Vendas, Suporte ou Trocas.",
    )
    numero = models.CharField(max_length=20)
    setor = models.CharField(max_length=50, blank=True)
    ativo = models.BooleanField(default=True)
    ordem = models.PositiveIntegerField(default=0)

    class Meta:
        verbose_name = "WhatsApp de atendimento"
        verbose_name_plural = "WhatsApps de atendimento"
        ordering = ["ordem", "id"]

    def __str__(self):
        return f"{self.nome} — {self.numero}"