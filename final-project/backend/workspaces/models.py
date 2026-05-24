import uuid
from django.db import models


class Workspace(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=80)
    member_ids = models.JSONField(default=list)
    created_at = models.DateTimeField(auto_now_add=True)

    def has_member(self, user_id: str) -> bool:
        return str(user_id) in [str(m) for m in self.member_ids]


class Note(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    workspace = models.ForeignKey(
        Workspace, on_delete=models.CASCADE, related_name="notes"
    )
    title = models.CharField(max_length=200)
    content = models.TextField(max_length=10000)
    author_id = models.CharField(max_length=255)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["workspace", "title"],
                name="unique_note_title_per_workspace"
            )
        ]
        ordering = ["-created_at"]
