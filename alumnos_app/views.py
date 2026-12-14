from django.contrib.auth import authenticate
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.decorators import (
    api_view,
    authentication_classes,
    permission_classes,
    throttle_classes,
)
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle

from .models import Alumno, AsignaturaSemestre
from .serializers import AlumnoSerializer, AsignaturaSemestreSerializer


class LoginThrottle(AnonRateThrottle):
    scope = 'login'

@api_view(['POST'])
@authentication_classes([])
@permission_classes([AllowAny])
@throttle_classes([LoginThrottle])
def login(request):
    username = request.data.get('username')
    password = request.data.get('password')

    if not username or not password:
        return Response(
            {'error': 'Debe enviar username y password'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    user = authenticate(username=username, password=password)
    if user is None:
        return Response(
            {'error': 'Credenciales inválidas'},
            status=status.HTTP_401_UNAUTHORIZED,
        )

    token, _ = Token.objects.get_or_create(user=user)
    return Response(
        {'token': token.key, 'usuario': user.username, 'user_id': user.id},
        status=status.HTTP_200_OK,
    )


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout(request):
    request.user.auth_token.delete()
    return Response(
        {'mensaje': 'Sesión cerrada'},
        status=status.HTTP_202_ACCEPTED,
    )

@api_view(['POST', 'PUT'])
@permission_classes([IsAuthenticated])
def crear_alumno(request):
    serializer = AlumnoSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def listar_alumnos(request):
    alumnos = Alumno.objects.all()
    serializer = AlumnoSerializer(alumnos, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def asignaturas_de_alumno(request, id):
    try:
        alumno = Alumno.objects.get(pk=id)
    except Alumno.DoesNotExist:
        return Response({'error': 'Alumno no encontrado'}, status=status.HTTP_404_NOT_FOUND)

    asignaturas = alumno.asignaturas.all()
    serializer = AsignaturaSemestreSerializer(asignaturas, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def modificar_alumno(request, id):
    try:
        alumno = Alumno.objects.get(pk=id)
    except Alumno.DoesNotExist:
        return Response({'error': 'Alumno no encontrado'}, status=status.HTTP_404_NOT_FOUND)

    serializer = AlumnoSerializer(alumno, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_200_OK)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def eliminar_alumno(request, id):
    try:
        alumno = Alumno.objects.get(pk=id)
    except Alumno.DoesNotExist:
        return Response({'error': 'Alumno no encontrado'}, status=status.HTTP_404_NOT_FOUND)

    alumno.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)

@api_view(['POST', 'PUT'])
@permission_classes([IsAuthenticated])
def crear_asignatura(request):
    serializer = AsignaturaSemestreSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def listar_asignaturas(request):
    asignaturas = AsignaturaSemestre.objects.all()
    serializer = AsignaturaSemestreSerializer(asignaturas, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def modificar_asignatura(request, id):
    try:
        asignatura = AsignaturaSemestre.objects.get(pk=id)
    except AsignaturaSemestre.DoesNotExist:
        return Response({'error': 'Asignatura no encontrada'}, status=status.HTTP_404_NOT_FOUND)

    serializer = AsignaturaSemestreSerializer(asignatura, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_200_OK)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def eliminar_asignatura(request, id):
    try:
        asignatura = AsignaturaSemestre.objects.get(pk=id)
    except AsignaturaSemestre.DoesNotExist:
        return Response({'error': 'Asignatura no encontrada'}, status=status.HTTP_404_NOT_FOUND)

    asignatura.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)