from rest_framework import generics, permissions
from django.contrib.auth.models import User
from .serializers import UserSerializer, RegisterSerializer, ProfileSerializer
from .models import Profile
from rest_framework.authtoken.views import ObtainAuthToken
from rest_framework.authtoken.models import Token
from rest_framework.response import Response


class RegisterAPIView(generics.CreateAPIView):
	queryset = User.objects.all()
	serializer_class = RegisterSerializer
	permission_classes = [permissions.AllowAny]


class ProfileRetrieveUpdateAPIView(generics.RetrieveUpdateAPIView):
	queryset = Profile.objects.select_related('user').all()
	serializer_class = ProfileSerializer
	permission_classes = [permissions.IsAuthenticated]

	def get_object(self):
		return self.request.user.profile


class CustomObtainAuthToken(ObtainAuthToken):
	def post(self, request, *args, **kwargs):
		response = super().post(request, *args, **kwargs)
		token = Token.objects.get(key=response.data['token'])
		user = token.user
		return Response({'token': token.key, 'user_id': user.pk, 'username': user.username})
