from rest_framework import serializers

from ..models import ConfiguracaoLoja, WhatsappAtendimento


class WhatsappAtendimentoSerializer(serializers.ModelSerializer):
    class Meta:
        model = WhatsappAtendimento
        fields = [
            "id",
            "nome",
            "numero",
            "setor",
            "ativo",
            "ordem",
        ]


class ConfiguracaoLojaSerializer(serializers.ModelSerializer):
    logo = serializers.SerializerMethodField()
    formas_pagamento = serializers.SerializerMethodField()
    whatsapps_atendimento = WhatsappAtendimentoSerializer(
        many=True,
        read_only=True,
    )

    class Meta:
        model = ConfiguracaoLoja
        fields = [
            "nome_loja",
            "logo",
            "descricao",
            "documento",
            "whatsapp_pedidos",
            "email",
            "instagram",
            "endereco",
            "horario_atendimento",
            "mensagem_inicial_pedido",
            "retirada_habilitada",
            "instrucoes_retirada",
            "entrega_habilitada",
            "observacoes_entrega",
            "aceita_cartao_credito",
            "aceita_cartao_debito",
            "aceita_pix",
            "aceita_dinheiro",
            "formas_pagamento",
            "maximo_parcelas",
            "parcelamento_sem_juros",
            "valor_minimo_parcela",
            "observacoes_pagamento",
            "whatsapps_atendimento",
            "atualizado_em",
        ]
        read_only_fields = ["atualizado_em"]

    def get_logo(self, obj):
        if not obj.logo:
            return None

        url = obj.logo.url
        request = self.context.get("request")

        if request:
            return request.build_absolute_uri(url)

        return url

    def get_formas_pagamento(self, obj):
        formas = []

        if obj.aceita_cartao_credito:
            formas.append("Cartão de crédito")
        if obj.aceita_cartao_debito:
            formas.append("Cartão de débito")
        if obj.aceita_pix:
            formas.append("Pix")
        if obj.aceita_dinheiro:
            formas.append("Dinheiro")

        return formas