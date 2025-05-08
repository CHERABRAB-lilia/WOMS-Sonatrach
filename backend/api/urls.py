from django.urls import path
from.views import get_prevision_by_projet, home
from . import views
from .views import get_ingenieurs
from .views import creer_projet_avec_prevision

urlpatterns = [
    path('',home),
    path('api/login/', views.login_user, name='login_user'),
    path('api/user_logout/', views.user_logout, name='user_logout'),
    path('api/add_user/', views.add_user, name='add_user'),
    path('api/import-excel/', views.import_excel, name='import_excel'),
    path('api/ingenieurs/', get_ingenieurs, name='get_ingenieurs'),
    path('api/creer-projet/', creer_projet_avec_prevision, name='creer-projet'),
    path('api/projets/', views.liste_projets, name='liste_projets'),
    path('api/liste_utilisateurs/', views.liste_utilisateurs, name='liste_utilisateurs'),
    path('api/creer-rapport/', views.creer_rapport, name='creer_rapport'),
    path('api/prevision/<int:projet_id>/', get_prevision_by_projet, name='get_prevision_by_projet'),
]