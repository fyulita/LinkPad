from django.contrib import admin

from apps.notes.models import Note, NoteShare


class NoteShareInline(admin.TabularInline):
    model = NoteShare
    extra = 0


@admin.register(Note)
class NoteAdmin(admin.ModelAdmin):
    list_display = ("title", "owner", "updated_at", "created_at")
    list_filter = ("owner",)
    search_fields = ("title", "content", "owner__username")
    readonly_fields = ("created_at", "updated_at")
    inlines = [NoteShareInline]


@admin.register(NoteShare)
class NoteShareAdmin(admin.ModelAdmin):
    list_display = ("note", "user", "can_edit", "updated_at")
    list_filter = ("can_edit",)
    search_fields = ("note__title", "user__username")
