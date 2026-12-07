from django.core.management.base import BaseCommand
from tasks.models import Task

class Command(BaseCommand):
    help = "Create sample tasks if the database is empty"

    def handle(self, *args, **options):
        if Task.objects.exists():
            self.stdout.write(self.style.WARNING("Tasks already exist; skipping seed."))
            return
        sample = [
            ("Finish assignment UI", "Build the task list and form.", "In Progress", "High", "2026-12-08"),
            ("Write README", "Document install and run instructions.", "Pending", "Medium", "2026-12-09"),
            ("Review API validation", "Test invalid status and missing title.", "Completed", "Low", "2026-12-06"),
        ]
        for title, desc, status, priority, due in sample:
            Task.objects.create(title=title, description=desc, status=status, priority=priority, due_date=due)
        self.stdout.write(self.style.SUCCESS("Sample tasks created."))
