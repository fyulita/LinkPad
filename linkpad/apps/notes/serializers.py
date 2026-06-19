from rest_framework import serializers

from apps.notes.models import Note, NoteShare


def title_from_content(content: str) -> str:
    lines = [line.strip() for line in content.splitlines() if line.strip()]
    title = lines[0] if lines else "Untitled note"
    return title[:200]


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
        extra_kwargs = {"title": {"required": False, "allow_blank": True}}

    def validate(self, attrs):
        content = attrs.get("content", getattr(self.instance, "content", ""))
        if not content.strip():
            raise serializers.ValidationError({"content": "Content is required."})
        attrs["title"] = title_from_content(content)
        return attrs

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
