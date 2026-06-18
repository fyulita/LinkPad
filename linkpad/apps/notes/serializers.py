from rest_framework import serializers

from apps.notes.models import Note


class NoteSerializer(serializers.ModelSerializer):
    owner_username = serializers.CharField(source="owner.username", read_only=True)

    class Meta:
        model = Note
        fields = ["id", "owner_username", "title", "content", "created_at", "updated_at"]
        read_only_fields = ["id", "owner_username", "created_at", "updated_at"]
