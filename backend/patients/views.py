from django.db.models import Q
from rest_framework import viewsets, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework import status
from .models import Patient
from .serializers import PatientSerializer

class PatientViewSet(viewsets.ModelViewSet):
    queryset = Patient.objects.all()
    serializer_class = PatientSerializer
    filter_backends = [filters.SearchFilter]
    search_fields = ["name"]

    def get_queryset(self):
        queryset = super().get_queryset()
        ward = self.request.query_params.get("ward")
        department = self.request.query_params.get("department")
        doctor = self.request.query_params.get("doctor")
        patient_status = self.request.query_params.get("status")

        if ward:
            queryset = queryset.filter(ward=ward)
        if department:
            queryset = queryset.filter(department=department)
        if doctor:
            queryset = queryset.filter(doctor=doctor)
        if patient_status:
            queryset = queryset.filter(status=patient_status)
        return queryset

    @action(detail=True, methods=["patch"])
    def discharge(self, request, pk=None):
        patient = self.get_object()
        patient.status = "Discharged"
        patient.save(update_fields=["status", "updated_at"])
        return Response(self.get_serializer(patient).data, status=status.HTTP_200_OK)
