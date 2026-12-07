from django.test import TestCase
from rest_framework.test import APIClient
from .models import Task

class TaskApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()

    def test_create_task(self):
        response = self.client.post("/api/tasks/", {
            "title": "Test task", "description": "Testing API",
            "status": "Pending", "priority": "High", "due_date": "2026-12-10"
        }, format="json")
        self.assertEqual(response.status_code, 201)
        self.assertEqual(Task.objects.count(), 1)

    def test_title_required(self):
        response = self.client.post("/api/tasks/", {"title": "   "}, format="json")
        self.assertEqual(response.status_code, 400)

    def test_unknown_task_returns_404(self):
        response = self.client.get("/api/tasks/99999/")
        self.assertEqual(response.status_code, 404)
