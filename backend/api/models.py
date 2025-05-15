from decimal import Decimal
from django.db import models
from django.utils import timezone
from django.contrib.auth.hashers import make_password, check_password



class Utilisateur(models.Model):
    ROLE_CHOICES = [
        ('ingenieur', 'Ingénieur'),
        ('top_manager', 'Top Manager'),
        ('chef', 'Chef de projet'),
    ]
    nom = models.CharField(max_length=100)
    prenom = models.CharField(max_length=100)
    email = models.EmailField(unique=True)
    mdp = models.CharField(max_length=128)  # ahshed password
    role = models.CharField(max_length=20, choices=ROLE_CHOICES)

    def set_password(self, raw_password):
        self.mdp = make_password(raw_password)
    
    def check_password(self, raw_password):
        return check_password(raw_password, self.mdp)



class ProjetForage(models.Model):
    EN_COURS = 'en_cours'
    SUSPENDU = 'suspendu'
    TERMINE = 'termine'

    STATUS_CHOICES = [
        (EN_COURS, 'En cours'),
        (SUSPENDU, 'Suspendu'),
        (TERMINE, 'Terminé'),
    ]
    # so we can dipslay to the user only projects created by him
    created_by = models.ForeignKey(Utilisateur, on_delete=models.CASCADE, related_name='projets') 
    nom_projet = models.CharField(max_length=100)
    lieu = models.CharField(max_length=100)
    nom_puit = models.CharField(max_length=100)
    date_projet = models.DateField(default=timezone.now) # the date of the creation 
    status = models.CharField(
        max_length=10,
        choices=STATUS_CHOICES,
        default=EN_COURS
    )

    affected_user = models.ForeignKey(
        Utilisateur,
        null=True, blank=True,
        on_delete=models.SET_NULL,
        related_name='projets_assignés'
    )



# when we create the project and import the prevision it will be stocked here
class Prevision(models.Model):
    # project has one prevision and prevision realted to one project
    projet = models.OneToOneField(ProjetForage, on_delete=models.CASCADE, related_name='prevision')
    fichier_excel = models.BinaryField()

#in each prevision we have a lot of operations each has cost and time
class Operation(models.Model):
    prevision = models.ForeignKey(Prevision, on_delete=models.CASCADE, related_name='operations')
    nom_operation = models.CharField(max_length=1000)
    phase = models.CharField(max_length=1000)
    cout_operation_prev = models.DecimalField(max_digits=20, decimal_places=4)
    temps_operation_prev = models.IntegerField()
    cout_operation_actual = models.DecimalField(max_digits=20, decimal_places=4,default=Decimal('0.00'))
    temps_operation_actual = models.IntegerField(default=0)
    



class Rapport(models.Model):
    utilisateur = models.ForeignKey(Utilisateur, on_delete=models.CASCADE, limit_choices_to={'role': 'ingenieur'})
    forage_projet = models.ForeignKey(ProjetForage, on_delete=models.CASCADE) # related to one project
    date_creation = models.DateField(auto_now_add=True)
    phase = models.CharField(max_length=1000)
    operation = models.CharField(max_length=1000)
    profondeur = models.FloatField(null=True, blank=True) #to allow null 
    cout = models.DecimalField(max_digits=12, decimal_places=2)
    jour_actuel = models.IntegerField()
    jour_planifie = models.IntegerField()
    probleme = models.TextField(blank=True, null=True) #to allow null 
    solution = models.TextField(blank=True, null=True)
    fichier_excel = models.BinaryField()


class Notification(models.Model):
    TYPES = (
        ('projet_assigne', 'Projet assigné'),
        ('rapport_soumis', 'Rapport soumis'),
        ('commentaire', 'Nouveau commentaire'),
        ('autre', 'Autre')
    )
    
    utilisateur = models.ForeignKey(Utilisateur, on_delete=models.CASCADE, related_name='notifications')
    type = models.CharField(max_length=50, choices=TYPES)
    message = models.TextField()
    date_creation = models.DateTimeField(auto_now_add=True)
    lu = models.BooleanField(default=False)
    lien = models.CharField(max_length=255, blank=True, null=True)  # URL ou identifiant pour rediriger l'utilisateur
    
    class Meta:
        ordering = ['-date_creation']
        
    def __str__(self):
        return f"{self.type} - {self.utilisateur.email} - {self.date_creation.strftime('%d/%m/%Y %H:%M')}"

