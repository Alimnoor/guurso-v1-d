from django.urls import path

from accounts.views import (
    RegisterView, 
    SendOTPView,
    VerifyOTPView,
    ProfileImageView,
    GalleryImageView,
    LoginView,
    RefreshView, 
    SetPasswordView,
    ProfileMeView,
    BasicProfileView,
    ProfileQuestionsView,

)

app_name = 'accounts'

urlpatterns = [
    path('auth/register/', RegisterView.as_view(), name='register'),
    path('auth/verify-otp/', VerifyOTPView.as_view(), name='verify-otp'),
    path('auth/send-otp/', SendOTPView.as_view(), name='send-otp'),
    path('auth/set-password/', SetPasswordView.as_view(), name='set-password'),
    path('auth/login/', LoginView.as_view(), name='login'),
    path("auth/refresh/", RefreshView.as_view(), name="auth-refresh"),

    path('profile/image/', ProfileImageView.as_view(), name='profile-image'),
    path('gallery/images/', GalleryImageView.as_view(), name='gallery-images'),
    path('profile/me/', ProfileMeView.as_view(), name='profile-me'),
    path('profile/basic/', BasicProfileView.as_view(), name='profile-basic'),
    path('profile/questions/', ProfileQuestionsView.as_view(), name='profile-questions'),
] 
