from rest_framework import serializers


class UsuarioMeSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    username = serializers.CharField()
    email = serializers.EmailField()
    first_name = serializers.CharField()
    last_name = serializers.CharField()
    is_staff = serializers.BooleanField()
    perfil = serializers.SerializerMethodField()
    permissoes = serializers.SerializerMethodField()

    def get_perfil(self, usuario):
        if usuario.is_superuser:
            return "organizador"

        if usuario.groups.filter(name__iexact="Organizador").exists():
            return "organizador"

        if usuario.groups.filter(name__iexact="Funcionario").exists():
            return "funcionario"

        return "sem_perfil"

    def get_permissoes(self, usuario):
        return sorted(usuario.get_all_permissions())