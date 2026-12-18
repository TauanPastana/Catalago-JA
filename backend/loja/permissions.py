from rest_framework.permissions import BasePermission


class IsOrganizador(BasePermission):
    message = "Apenas o organizador pode alterar as configurações da loja."

    def has_permission(self, request, view):
        usuario = request.user

        if not usuario or not usuario.is_authenticated:
            return False

        if usuario.is_superuser or usuario.is_staff:
            return True

        return usuario.groups.filter(
            name__iexact="Organizador"
        ).exists()