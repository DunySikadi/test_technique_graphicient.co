import logging
from django.db import IntegrityError
from django.db.models import Q
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import Note, Workspace
from .pagination import paginated_response
from .serializers import NoteSerializer, WorkspaceSerializer

logger = logging.getLogger("workspaces")


def error(code: str, message: str, http_status: int):
    return Response({"error": code, "message": message}, status=http_status)


def get_workspace_or_404(wid):
    try:
        return Workspace.objects.get(pk=wid), None
    except (Workspace.DoesNotExist, Exception):
        return None, error("NotFoundError", f"Workspace {wid} not found", 404)


def require_membership(workspace, user_id):
    if not workspace.has_member(user_id):
        logger.warning(
            "scoping_failure user_id=%s workspace_id=%s",
            user_id,
            workspace.id,
        )
        return error(
            "ForbiddenError",
            "You are not a member of this workspace",
            403,
        )
    return None


# ---------------------------------------------------------------------------
# Workspaces
# ---------------------------------------------------------------------------

@api_view(["GET", "POST"])
def workspaces(request):
    if request.method == "GET":
        quoted_id = f'"{request.user_id}"'
        qs = Workspace.objects.filter(member_ids__icontains=quoted_id)
        return paginated_response(qs, WorkspaceSerializer, request)

    name = (request.data.get("name") or "").strip()
    if not name or len(name) > 80:
        return error(
            "InvalidPayloadError",
            "name is required and must be 1–80 characters",
            400,
        )

    workspace = Workspace.objects.create(
        name=name,
        member_ids=[request.user_id],
    )
    logger.info(
        "workspace_created user_id=%s workspace_id=%s name=%s",
        request.user_id,
        workspace.id,
        workspace.name,
    )
    return Response(WorkspaceSerializer(workspace).data, status=201)


@api_view(["POST"])
def workspace_members(request, wid):
    workspace, err = get_workspace_or_404(wid)
    if err:
        return err

    forbidden = require_membership(workspace, request.user_id)
    if forbidden:
        return forbidden

    user_id_to_add = (request.data.get("userId") or "").strip()
    if not user_id_to_add:
        return error("InvalidPayloadError", "userId is required", 400)

    if not workspace.has_member(user_id_to_add):
        workspace.member_ids.append(user_id_to_add)
        workspace.save()
        logger.info(
            "member_added user_id=%s workspace_id=%s added=%s",
            request.user_id,
            workspace.id,
            user_id_to_add,
        )

    return Response(WorkspaceSerializer(workspace).data)


# ---------------------------------------------------------------------------
# Notes
# ---------------------------------------------------------------------------

@api_view(["GET", "POST"])
def notes(request, wid):
    workspace, err = get_workspace_or_404(wid)
    if err:
        return err

    forbidden = require_membership(workspace, request.user_id)
    if forbidden:
        return forbidden

    if request.method == "GET":
        qs = Note.objects.filter(workspace=workspace)
        search = request.query_params.get("search", "").strip()
        if search:
            qs = qs.filter(
                Q(title__icontains=search) | Q(content__icontains=search)
            )
        return paginated_response(qs, NoteSerializer, request)

    title = (request.data.get("title") or "").strip()
    content = (request.data.get("content") or "").strip()

    if not title or len(title) > 200:
        return error(
            "InvalidPayloadError",
            "title is required and must be 1–200 characters",
            400,
        )
    if not content or len(content) > 10000:
        return error(
            "InvalidPayloadError",
            "content is required and must be 1–10000 characters",
            400,
        )

    try:
        note = Note.objects.create(
            workspace=workspace,
            title=title,
            content=content,
            author_id=request.user_id,
        )
    except IntegrityError:
        return error(
            "ConflictError",
            f"A note titled '{title}' already exists in this workspace",
            409,
        )

    logger.info(
        "note_created user_id=%s workspace_id=%s note_id=%s",
        request.user_id,
        workspace.id,
        note.id,
    )
    return Response(NoteSerializer(note).data, status=201)


@api_view(["DELETE", "PATCH"])
def note_detail(request, wid, nid):
    workspace, err = get_workspace_or_404(wid)
    if err:
        return err

    forbidden = require_membership(workspace, request.user_id)
    if forbidden:
        return forbidden

    try:
        note = Note.objects.get(pk=nid, workspace=workspace)
    except Note.DoesNotExist:
        return error(
            "NotFoundError",
            f"Note {nid} not found in this workspace",
            404,
        )

    if request.method == "DELETE":
        note.delete()
        logger.info(
            "note_deleted user_id=%s workspace_id=%s note_id=%s",
            request.user_id,
            workspace.id,
            nid,
        )
        return Response(status=204)

    title = request.data.get("title")
    content = request.data.get("content")

    if title is None and content is None:
        return error(
            "InvalidPayloadError",
            "At least one of title or content is required",
            400,
        )
    if title is not None and (
        not str(title).strip()
        or len(str(title)) > 200
    ):
        return error(
            "InvalidPayloadError",
            "title must be 1–200 characters",
            400,
        )
    if content is not None and (
        not str(content).strip()
        or len(str(content)) > 10000
    ):
        return error(
            "InvalidPayloadError",
            "content must be 1–10000 characters",
            400,
        )

    if title is not None:
        note.title = title.strip()
    if content is not None:
        note.content = content.strip()

    try:
        note.save()
    except IntegrityError:
        return error(
            "ConflictError",
            f"A note titled '{note.title}' already exists in this workspace",
            409,
        )

    logger.info(
        "note_updated user_id=%s workspace_id=%s note_id=%s",
        request.user_id,
        workspace.id,
        note.id,
    )
    return Response(NoteSerializer(note).data)
