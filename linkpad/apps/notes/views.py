from django.contrib.auth import get_user_model
from django.db.models import Q
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response

from apps.notes.models import Note
from apps.notes.serializers import NoteSerializer


class NoteViewSet(viewsets.ModelViewSet):
    serializer_class = NoteSerializer

    def get_queryset(self):
        return (
            Note.objects.filter(Q(owner=self.request.user) | Q(shares__user=self.request.user))
            .select_related("owner")
            .prefetch_related("shares__user")
            .distinct()
        )

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)

    def perform_update(self, serializer):
        if not self.user_can_edit(serializer.instance):
            raise PermissionDenied("You do not have permission to edit this note.")
        serializer.save()

    def perform_destroy(self, instance):
        if instance.owner_id != self.request.user.id:
            raise PermissionDenied("Only the owner can delete this note.")
        instance.delete()

    def user_can_edit(self, note):
        if note.owner_id == self.request.user.id:
            return True
        return note.shares.filter(user=self.request.user, can_edit=True).exists()

    def require_owner(self, note):
        if note.owner_id != self.request.user.id:
            raise PermissionDenied("Only the owner can share this note.")

    @action(detail=True, methods=["post"])
    def share(self, request, pk=None):
        note = self.get_object()
        self.require_owner(note)

        username = str(request.data.get("username", "")).strip()
        can_edit = bool(request.data.get("can_edit", False))

        if not username:
            raise ValidationError({"username": "Username is required."})

        User = get_user_model()
        try:
            target_user = User.objects.get(username=username)
        except User.DoesNotExist as error:
            raise ValidationError({"username": "User does not exist."}) from error

        if target_user.id == note.owner_id:
            raise ValidationError({"username": "The owner already has access."})

        note.shares.update_or_create(user=target_user, defaults={"can_edit": can_edit})
        note._prefetched_objects_cache = {}
        serializer = self.get_serializer(note)
        return Response(serializer.data, status=status.HTTP_200_OK)

    @action(detail=True, methods=["post"], url_path="unshare")
    def unshare(self, request, pk=None):
        note = self.get_object()
        self.require_owner(note)

        username = str(request.data.get("username", "")).strip()
        if not username:
            raise ValidationError({"username": "Username is required."})

        deleted_count, _ = note.shares.filter(user__username=username).delete()
        if deleted_count == 0:
            raise ValidationError({"username": "This user does not have access to the note."})

        note._prefetched_objects_cache = {}
        serializer = self.get_serializer(note)
        return Response(serializer.data, status=status.HTTP_200_OK)
