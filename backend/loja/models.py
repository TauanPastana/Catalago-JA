from decimal import Decimal
from pathlib import Path
from uuid import uuid4

from django.core.exceptions import ValidationError
from django.core.validators import FileExtensionValidator, MinValueValidator
from django.db import models


class Categoria(models.Model):
    name = models.CharField(max_length=50)
    slug = models.SlugField(max_length=60, unique=True)

    class Meta:
        verbose_name = "Categoria"
        verbose_name_plural = "Categorias"
        ordering = ["name"]

    def __str__(self):
        return self.name


class Marca(models.Model):
    name = models.CharField(max_length=100)
    slug = models.SlugField(max_length=120, unique=True)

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


class Size(models.Model):
    name = models.CharField(max_length=50, unique=True)

    def __str__(self):
        return self.name


class TipoProduto(models.Model):
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(unique=True)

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
        if self.product_id:
            imagens_principais = ImagemProduto.objects.filter(
                product_id=self.product_id,
                is_main=True,
            ).exclude(pk=self.pk)

            if self.is_main:
                imagens_principais.update(is_main=False)

            elif not self.pk and not imagens_principais.exists():
                self.is_main = True

        super().save(*args, **kwargs)

    def __str__(self):
        return f"Imagem de {self.product.name}"