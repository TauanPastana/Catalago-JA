from django.db import migrations


def atualizar_dados_catalogo(apps, schema_editor):
    Marca = apps.get_model("loja", "Marca")
    Size = apps.get_model("loja", "Size")
    TipoProduto = apps.get_model("loja", "TipoProduto")

    # Remove as marcas que você pediu para retirar.
    # Como não existem produtos cadastrados inicialmente,
    # essa remoção não deve causar conflito.
    Marca.objects.filter(
        slug__in=[
            "lacoste",
            "puma",
        ]
    ).delete()

    # Marcas padrão
    marcas = [
        {
            "name": "Nike",
            "slug": "nike",
        },
        {
            "name": "Adidas",
            "slug": "adidas",
        },
        {
            "name": "KingDog",
            "slug": "kingdog",
        },
        {
            "name": "Look Gold",
            "slug": "look-gold",
        },
        {
            "name": "Duck Gold",
            "slug": "duck-gold",
        },
        {
            "name": "Dante",
            "slug": "dante",
        },
        {
            "name": "MonkeyX",
            "slug": "monkeyx",
        },
        {
            "name": "PlaySurf",
            "slug": "playsurf",
        },
    ]

    for marca in marcas:
        Marca.objects.get_or_create(
            slug=marca["slug"],
            defaults={
                "name": marca["name"],
            },
        )

    # Tamanhos e numerações.
    # Temporariamente ficam juntos na tabela Size.
    tamanhos_e_numeracoes = [
        "PP",
        "P",
        "M",
        "G",
        "GG",
        "XG",
        "34",
        "35",
        "36",
        "37",
        "38",
        "39",
        "40",
        "41",
        "42",
        "43",
        "44",
    ]

    for tamanho in tamanhos_e_numeracoes:
        Size.objects.get_or_create(
            name=tamanho,
        )

    # Tipos de produto
    tipos_produto = [
        {
            "name": "Short",
            "slug": "short",
        },
        {
            "name": "Cueca",
            "slug": "cueca",
        },
        {
            "name": "Boné",
            "slug": "bone",
        },
        {
            "name": "Mala",
            "slug": "mala",
        },
        {
            "name": "Redes",
            "slug": "redes",
        },
        {
            "name": "Toalha",
            "slug": "toalha",
        },
        {
            "name": "Camisa",
            "slug": "camisa",
        },
    ]

    for tipo in tipos_produto:
        TipoProduto.objects.get_or_create(
            slug=tipo["slug"],
            defaults={
                "name": tipo["name"],
            },
        )


def desfazer_atualizacao_catalogo(apps, schema_editor):
    Marca = apps.get_model("loja", "Marca")
    Size = apps.get_model("loja", "Size")
    TipoProduto = apps.get_model("loja", "TipoProduto")

    # Remove somente os registros adicionados por esta migration.
    # Os registros antigos Nike e Adidas são preservados.
    Marca.objects.filter(
        slug__in=[
            "kingdog",
            "look-gold",
            "duck-gold",
            "dante",
            "monkeyx",
            "playsurf",
        ]
    ).delete()

    Size.objects.filter(
        name__in=[
            "34",
            "35",
            "36",
            "37",
            "38",
            "39",
            "40",
            "41",
            "42",
            "43",
            "44",
        ]
    ).delete()

    TipoProduto.objects.filter(
        slug__in=[
            "short",
            "cueca",
            "bone",
            "mala",
            "redes",
            "toalha",
            "camisa",
        ]
    ).delete()


class Migration(migrations.Migration):

    dependencies = [
        ("loja", "0005_rename_category_categoria_rename_color_cor_and_more"),
    ]

    operations = [
        migrations.RunPython(
            atualizar_dados_catalogo,
            desfazer_atualizacao_catalogo,
        ),
    ]