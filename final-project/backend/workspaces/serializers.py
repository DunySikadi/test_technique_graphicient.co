from rest_framework import serializers
from .models import Workspace, Note


class WorkspaceSerializer(serializers.ModelSerializer):
    memberIds = serializers.JSONField(source="member_ids")
    createdAt = serializers.DateTimeField(source="created_at", read_only=True)

    class Meta:
        model = Workspace
        fields = ["id", "name", "memberIds", "createdAt"]


class NoteSerializer(serializers.ModelSerializer):
    workspaceId = serializers.UUIDField(source="workspace_id", read_only=True)
    authorId = serializers.CharField(source="author_id", read_only=True)
    createdAt = serializers.DateTimeField(source="created_at", read_only=True)
    updatedAt = serializers.DateTimeField(source="updated_at", read_only=True)

    class Meta:
        model = Note
        fields = [
            "id",
            "workspaceId",
            "title",
            "content",
            "authorId",
            "createdAt",
            "updatedAt",
        ]
