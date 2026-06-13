from django.urls import path
from .views import RegisterAPIView, CustomObtainAuthToken, ProfileRetrieveUpdateAPIView

urlpatterns = [
    path('register/', RegisterAPIView.as_view(), name='register'),
    path('login/', CustomObtainAuthToken.as_view(), name='login'),
    path('profile/', ProfileRetrieveUpdateAPIView.as_view(), name='profile'),
]
