from rest_framework import serializers
from loja.models import Brand
class BrandSerializer(serializers.ModelSerializer):

    class Meta:
        model = Brand
        fields = ('name', 'slug')