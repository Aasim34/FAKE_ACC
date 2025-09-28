from django.urls import path
from . import views

urlpatterns = [
    # JSON API only
    path('api/health', views.api_health, name='api_health'),
    path('api/predict', views.api_predict, name='api_predict'),
]
