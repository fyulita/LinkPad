from django.contrib import admin

from apps.notes.models import Note


@admin.register(Note)
class NoteAdmin(admin.ModelAdmin):
    list_display = ("title", "owner", "updated_at", "created_at")
    list_filter = ("owner",)
    search_fields = ("title", "content", "owner__username")
    readonly_fields = ("created_at", "updated_at")
