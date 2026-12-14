from django.contrib import admin

from .models import Alumno, AsignaturaSemestre


@admin.register(Alumno)
class AlumnoAdmin(admin.ModelAdmin):
    list_display = ('id', 'rut', 'nombres', 'apellidos', 'email', 'carrera')
    search_fields = ('rut', 'nombres', 'apellidos')


@admin.register(AsignaturaSemestre)
class AsignaturaSemestreAdmin(admin.ModelAdmin):
    list_display = ('id', 'codigo', 'nombre', 'semestre', 'nota_final', 'alumno')
    list_filter = ('semestre',)
