"""
URL configuration for evaluacion4 project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/6.1/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""

from django.contrib import admin
from django.urls import path

from alumnos_app import views

urlpatterns = [
    path('admin/', admin.site.urls),

    path('login', views.login),
    path('logout', views.logout),

    path('alumno/crear', views.crear_alumno),
    path('alumnos', views.listar_alumnos),
    path('alumno/<int:id>/asignaturas', views.asignaturas_de_alumno),
    path('alumno/modificar/<int:id>', views.modificar_alumno),
    path('alumno/eliminar/<int:id>', views.eliminar_alumno),

    path('asignatura/crear', views.crear_asignatura),
    path('asignaturas', views.listar_asignaturas),
    path('asignatura/modificar/<int:id>', views.modificar_asignatura),
    path('asignatura/eliminar/<int:id>', views.eliminar_asignatura),
]
