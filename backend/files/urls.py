from django.urls import path
from .views import health, file_list_create, file_detail

urlpatterns = [
    path('health/', health, name='health'),
    path('files/', file_list_create, name='file-list-create'),
    path('files/<int:pk>/', file_detail, name='file-detail'),
]