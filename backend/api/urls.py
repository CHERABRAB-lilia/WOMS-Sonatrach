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
    #path('api/creer-rapport/', views.creer_rapport, name='creer_rapport'),
    path('api/prevision/<int:projet_id>/', get_prevision_by_projet, name='get_prevision_by_projet'),
    path('api/projets/update/<int:pk>/', views.update_projet, name='update_projet'),
    path('api/rapports/', views.liste_rapports, name='liste_rapports'),
    path('api/projets/<int:projet_id>/rapports/', views.get_rapports_projet, name='api_rapports_projet'),
    path('api/rapports/<int:rapport_id>/telecharger/', views.telecharger_rapport_excel, name='api_telecharger_rapport'),
    path('api/rapports/<int:rapport_id>/apercu/', views.apercu_rapport),
    path('api/change_password/', views.change_password, name='change_password'),  # Changed from change-password to change_password
    path('api/users/<int:user_id>/', views.get_user, name='get_user'),
    path('api/users/<int:user_id>/update/', views.update_user, name='update_user'),
    path('api/projet/<int:projet_id>/prog/', views.calculer_progression_projet),
    path('api/projet/<int:projet_id>/prog/', views.calculer_progression_projet),
    path("api/progression/<int:projet_id>/", views.get_progression_totale),
    path('api/projets/<int:projet_id>/details/', views.get_project_details, name='projet-details'),
    path('api/daily-costs/', views.get_daily_costs, name='daily_costs'),
    path('api/projet/<int:projet_id>/phase-costs/', views.get_phase_costs, name='phase_costs'),
    path('api/prestataires/',views.liste_prestataires, name='liste_prestataire'),
    path('api/prestataire/new/',views.ajouter_prestataire, name='new_prestataire'),
    path('api/check_last_problem/<int:projet_id>', views.check_last_problem, name='check_last_problem_resolved'),
    path('api/resolut/<int:prestataire_id>/', views.increment_nb_resolution, name='increment_nb_resolution'),

    # Corriger ces lignes en ajoutant le préfixe 'api/'
    path('api/notifications/', views.get_notifications, name='get_notifications'),
    path('api/notifications/unread-count/', views.get_unread_notifications_count, name='get_unread_notifications_count'),
    path('api/notifications/<int:notification_id>/read/', views.mark_notification_read, name='mark_notification_read'),
]