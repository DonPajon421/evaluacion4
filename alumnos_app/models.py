from decimal import Decimal

from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models


class Alumno(models.Model):
    rut = models.CharField(max_length=12, unique=True)
    nombres = models.CharField(max_length=100)
    apellidos = models.CharField(max_length=100)
    email = models.EmailField(max_length=100)
    carrera = models.CharField(max_length=100)

    class Meta:
        db_table = 'alumno'
        ordering = ['id']

    def __str__(self):
        return f'{self.rut} - {self.nombres} {self.apellidos}'


class AsignaturaSemestre(models.Model):
    codigo = models.CharField(max_length=10)
    nombre = models.CharField(max_length=100)
    semestre = models.CharField(max_length=6)
    nota_final = models.DecimalField(
        max_digits=2,
        decimal_places=1,
        validators=[
            MinValueValidator(Decimal('4.0')),
            MaxValueValidator(Decimal('7.0')),
        ],
    )
    alumno = models.ForeignKey(
        Alumno,
        on_delete=models.CASCADE,
        related_name='asignaturas',
    )

    class Meta:
        db_table = 'asignatura_semestre'
        ordering = ['id']
        constraints = [
            models.UniqueConstraint(
                fields=['alumno', 'codigo'],
                name='uq_alumno_codigo',
            ),
            models.CheckConstraint(
                condition=models.Q(nota_final__gte=Decimal('4.0')) & models.Q(nota_final__lte=Decimal('7.0')),
                name='ck_nota_final_aprobada',
            ),
        ]

    def __str__(self):
        return f'{self.codigo} - {self.nombre} ({self.semestre}): {self.nota_final}'