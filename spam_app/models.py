from django.db import models
from django.contrib.auth.models import User

class Classification(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    profile_picture = models.BooleanField(default=False)
    username = models.CharField(max_length=255)
    full_name = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    has_external_url = models.BooleanField(default=False)
    private_account = models.BooleanField(default=False)
    number_of_posts = models.IntegerField(default=0)
    number_of_followers = models.IntegerField(default=0)
    number_of_follows = models.IntegerField(default=0)
    prediction = models.CharField(max_length=50)  # 'Spammer' or 'Genuine'
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"{self.username} - {self.prediction} ({self.created_at})"
    
    class Meta:
        ordering = ['-created_at']
