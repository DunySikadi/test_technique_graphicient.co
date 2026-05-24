from django.urls import path
from . import views

urlpatterns = [
    path("workspaces", views.workspaces),
    path("workspaces/<str:wid>/members", views.workspace_members),
    path("workspaces/<str:wid>/notes", views.notes),
    path("workspaces/<str:wid>/notes/<str:nid>", views.note_detail),
]
