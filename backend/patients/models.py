from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator

class Patient(models.Model):
    GENDER_CHOICES = [("Male", "Male"), ("Female", "Female"), ("Other", "Other")]
    WARD_CHOICES = [
        ("General Ward", "General Ward"),
        ("ICU", "ICU"),
        ("Private Ward", "Private Ward"),
        ("Emergency Ward", "Emergency Ward"),
    ]
    DEPARTMENT_CHOICES = [
        ("Cardiology", "Cardiology"),
        ("Neurology", "Neurology"),
        ("Orthopedics", "Orthopedics"),
        ("General Medicine", "General Medicine"),
        ("Pediatrics", "Pediatrics"),
        ("Dermatology", "Dermatology"),
    ]
    DOCTOR_CHOICES = [
        ("Dr. Ravi", "Dr. Ravi"),
        ("Dr. Priya", "Dr. Priya"),
        ("Dr. Kumar", "Dr. Kumar"),
        ("Dr. Ananya", "Dr. Ananya"),
    ]
    STATUS_CHOICES = [("Admitted", "Admitted"), ("Discharged", "Discharged")]

    name = models.CharField(max_length=100)
    age = models.PositiveSmallIntegerField(validators=[MinValueValidator(0), MaxValueValidator(120)])
    gender = models.CharField(max_length=10, choices=GENDER_CHOICES)
    ward = models.CharField(max_length=50, choices=WARD_CHOICES)
    department = models.CharField(max_length=50, choices=DEPARTMENT_CHOICES)
    doctor = models.CharField(max_length=100, choices=DOCTOR_CHOICES)
    admission_date = models.DateField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="Admitted")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.name} ({self.status})"
