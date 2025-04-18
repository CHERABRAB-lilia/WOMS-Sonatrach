from django.urls import path
from.views import home
from . import views


urlpatterns = [
    path('',home),
    path('api/login/', views.login_user, name='login_user')
]