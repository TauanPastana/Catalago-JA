from rest_framework.permissions import BasePermission


class IsOrganizador(BasePermission):
    message = "Apenas o organizador pode alterar as configurações da loja."

    def has_permission(self, request, view):
        usuario = request.user

        if not usuario or not usuario.is_authenticated:
            return False

        if usuario.is_superuser:
            return True

        return usuario.groups.filter(
            name__iexact="Organizador"
        ).exists()

class PodeAlterarConfiguracao(BasePermission):
    message = "Você não tem permissão para alterar as configurações da loja."

    def has_permission(self, request, view):
        usuario = request.user
        

        if not usuario or not usuario.is_authenticated:
            return False

        return usuario.has_perm("loja.change_configuracaoloja")