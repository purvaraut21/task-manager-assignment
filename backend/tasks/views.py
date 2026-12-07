from rest_framework import viewsets, filters
from rest_framework.decorators import api_view
from rest_framework.response import Response
from django.db.models import Count
from .models import Task
from .serializers import TaskSerializer

class TaskViewSet(viewsets.ModelViewSet):
    queryset = Task.objects.all()
    serializer_class = TaskSerializer
    filter_backends = [filters.SearchFilter]
    search_fields = ["title"]

    def get_queryset(self):
        queryset = super().get_queryset()
        status = self.request.query_params.get("status")
        priority = self.request.query_params.get("priority")
        if status:
            queryset = queryset.filter(status=status)
        if priority:
            queryset = queryset.filter(priority=priority)
        return queryset

@api_view(["GET"])
def summary(request):
    counts = {row["status"]: row["count"] for row in Task.objects.values("status").annotate(count=Count("id"))}
    return Response({
        "total": Task.objects.count(),
        "pending": counts.get("Pending", 0),
        "in_progress": counts.get("In Progress", 0),
        "completed": counts.get("Completed", 0),
    })
