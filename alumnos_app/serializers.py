from rest_framework import serializers

from .models import Alumno, AsignaturaSemestre


class AlumnoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Alumno
        fields = ['id', 'rut', 'nombres', 'apellidos', 'email', 'carrera']


class AsignaturaSemestreSerializer(serializers.ModelSerializer):
    class Meta:
        model = AsignaturaSemestre
        fields = ['id', 'codigo', 'nombre', 'semestre', 'nota_final', 'alumno']