from decimal import Decimal

from django.core.validators import MinValueValidator
from django.db import models


class Categoria(models.Model):
    """
    Ex.: Masculino, Feminino, Infantil.
    Usada para filtros e organização da vitrine.
    """

    name = models.CharField(max_length=50)
    slug = models.SlugField(max_length=60, unique=True)

    class Meta:
        verbose_name = "Categoria"
        verbose_name_plural = "Categorias"
        ordering = ["name"]

    def __str__(self):
        return self.name


class Marca(models.Model):
    """
    Marca da roupa (Nike, Adidas, KingDog).
    Também entra nos filtros da vitrine.
    """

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
    ext = filename.split(".")[-1]
    product_name = instance.product.name.replace(" ", "_").lower()
    number = instance.order if instance.order is not None else 0
    return f"products/{product_name}_{number}.{ext}"


class ImagemProduto(models.Model):
    product = models.ForeignKey(
        Produto,
        related_name="images",
        on_delete=models.CASCADE,
    )
    image = models.ImageField(upload_to=product_image_path)
    alt_text = models.CharField(max_length=255, blank=True)
    is_main = models.BooleanField(default=False)
    order = models.PositiveIntegerField(default=0)

    class Meta:
        verbose_name = "Imagem do produto"
        verbose_name_plural = "Imagens do produto"
        ordering = ["order"]

    def __str__(self):
        return f"Imagem de {self.product.name}"