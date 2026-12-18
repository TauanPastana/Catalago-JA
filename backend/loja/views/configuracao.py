from rest_framework.permissions import (
    AllowAny,
    IsAuthenticated,
    SAFE_METHODS,
)
from rest_framework.response import Response
from rest_framework.views import APIView

from loja.models import ConfiguracaoLoja
from loja.permissions import PodeAlterarConfiguracao
from loja.serializers import ConfiguracaoLojaSerializer


class ConfiguracaoLojaAPIView(APIView):
    def get_permissions(self):
        if self.request.method in SAFE_METHODS:
            return [AllowAny()]

        return [
            IsAuthenticated(),
            PodeAlterarConfiguracao(),
        ]

    def get(self, request):
        configuracao = ConfiguracaoLoja.carregar()

        serializer = ConfiguracaoLojaSerializer(
            configuracao,
            context={"request": request},
        )
        return Response(serializer.data)

    def patch(self, request):
        configuracao = ConfiguracaoLoja.carregar()

        serializer = ConfiguracaoLojaSerializer(
            configuracao,
            data=request.data,
            partial=True,
            context={"request": request},
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response(serializer.data)