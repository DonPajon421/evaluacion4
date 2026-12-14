from django.apps import AppConfig


class AlumnosAppConfig(AppConfig):
    # AutoField = int (como pide el diagrama); BigAutoField sería bigint
    default_auto_field = "django.db.models.AutoField"
    name = "alumnos_app"
