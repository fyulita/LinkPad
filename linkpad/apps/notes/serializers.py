from rest_framework import serializers

from apps.notes.models import Note, NoteShare


class NoteShareSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source="user.username", read_only=True)

    class Meta:
        model = NoteShare
        fields = ["id", "username", "can_edit", "created_at", "updated_at"]
        read_only_fields = ["id", "username", "created_at", "updated_at"]


class NoteSerializer(serializers.ModelSerializer):
    owner_username = serializers.CharField(source="owner.username", read_only=True)
    is_owner = serializers.SerializerMethodField()
    can_edit = serializers.SerializerMethodField()
    shares = NoteShareSerializer(many=True, read_only=True)

    class Meta:
        model = Note
        fields = [
            "id",
            "owner_username",
            "is_owner",
            "can_edit",
            "shares",
            "title",
            "content",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "owner_username",
            "is_owner",
            "can_edit",
            "shares",
            "created_at",
            "updated_at",
        ]

    def get_is_owner(self, note):
        request = self.context.get("request")
        return bool(request and note.owner_id == request.user.id)

    def get_can_edit(self, note):
        request = self.context.get("request")
        if not request:
            return False
        if note.owner_id == request.user.id:
            return True
        return note.shares.filter(user=request.user, can_edit=True).exists()
