from rest_framework.routers import DefaultRouter
from django.urls import path, include
from .views import TaskViewSet, summary

router = DefaultRouter()
router.register("tasks", TaskViewSet, basename="task")

urlpatterns = [
    path("", include(router.urls)),
    path("summary/", summary, name="summary"),
]
