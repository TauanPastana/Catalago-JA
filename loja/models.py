from django.db import models



class Category(models.Model):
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


class Brand(models.Model):
    """
    Marca da roupa (Nike, Adidas, KingDog.).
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

class Color(models.Model):
    name = models.CharField(max_length=100, unique=True)
    hex = models.CharField(max_length=7)

    def __str__(self):
        return self.name
    
class Size(models.Model):
    name = models.CharField(max_length=50, unique=True)

    def __str__(self):
        return self.name
    
class ProductType(models.Model):
    name = models.CharField(max_length=100, unique=True)  # Casaco, Calça, Bermuda, Short
    slug = models.SlugField(unique=True)

    def __str__(self):
        return self.name

class Product(models.Model):
    """
    Produto principal da loja.
    É o que aparece na vitrine e na página de detalhes.
    """
    category = models.ForeignKey(
        Category,
        related_name="products",
        on_delete=models.PROTECT,
    )
    brand = models.ForeignKey(
        Brand,
        related_name="products",
        on_delete=models.PROTECT,
        null=True,
        blank=True,
    )

    productype = models.ForeignKey(ProductType, related_name="products", on_delete=models.PROTECT)

    name = models.CharField(max_length=200)
    slug = models.SlugField(max_length=220, unique=True)

    description = models.TextField(blank=True)

    price = models.DecimalField(max_digits=10, decimal_places=2)

    # Cores e tamanhos disponíveis para exibição/filtro (sem estoque por combinação)
    available_colors = models.ManyToManyField(Color, related_name="products")

    available_sizes = models.ManyToManyField(Size, related_name='products')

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
        # por padrão, mais novos primeiro → ajuda no filtro de novidades
        ordering = ["-created_at"]

    def __str__(self):
        return self.name


class ProductImage(models.Model):
    """
    Imagens do produto (galeria).
    """
    product = models.ForeignKey(
        Product,
        related_name="images",
        on_delete=models.CASCADE,
    )
    image = models.ImageField(upload_to="products/")
    alt_text = models.CharField(max_length=255, blank=True)
    is_main = models.BooleanField(
        default=False,
        help_text="Imagem principal para a vitrine",
    )
    order = models.PositiveIntegerField(
        default=0,
        help_text="Ordem de exibição na galeria",
    )

    class Meta:
        verbose_name = "Imagem do produto"
        verbose_name_plural = "Imagens do produto"
        ordering = ["order"]

    def __str__(self):
        return f"Imagem de {self.product.name}"
    


