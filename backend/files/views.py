from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status

from .models import EmployeeFile
from .serializers import EmployeeFileSerializer


@api_view(['GET'])
def health(request):
    return Response({"status": "ok", "message": "Backend is working"})


@api_view(['GET', 'POST'])
def file_list_create(request):
    if request.method == 'GET':
        files = EmployeeFile.objects.all().order_by('-uploaded_at')
        serializer = EmployeeFileSerializer(files, many=True)
        return Response(serializer.data)

    if request.method == 'POST':
        serializer = EmployeeFileSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PUT', 'DELETE'])
def file_detail(request, pk):
    try:
        file_obj = EmployeeFile.objects.get(pk=pk)
    except EmployeeFile.DoesNotExist:
        return Response({"detail": "Not found."}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        serializer = EmployeeFileSerializer(file_obj)
        return Response(serializer.data)

    if request.method == 'PUT':
        serializer = EmployeeFileSerializer(file_obj, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    if request.method == 'DELETE':
        file_obj.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)