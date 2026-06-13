from django.db import models
from django.contrib.auth.models import User
from django.db.models.signals import post_save
from django.dispatch import receiver


class Profile(models.Model):
	user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
	bio = models.TextField(blank=True)
	phone = models.CharField(max_length=20, blank=True)
	is_vendor = models.BooleanField(default=False)

	def __str__(self):
		return f"Profile({self.user.username})"


@receiver(post_save, sender=User)
def create_or_update_user_profile(sender, instance, created, **kwargs):
	if created:
		Profile.objects.create(user=instance)

	else:
		if hasattr(instance, 'profile'):
			instance.profile.save()

