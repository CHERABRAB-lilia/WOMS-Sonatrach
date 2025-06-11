import base64
import datetime
import io
from django.utils import timezone 
from decimal import Decimal, InvalidOperation
import traceback
from django.http import HttpResponse
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.contrib.auth.hashers import check_password
from django.contrib.auth.models import User
import logging
from django.db.models import Sum
from django.db.models.functions import TruncDay
import json
from .models import Profondeur, Rapport, Utilisateur
import pandas as pd
import openpyxl
from decimal import Decimal
from django.core.mail import send_mail
from django.conf import settings
import json
from django.views.decorators.csrf import csrf_exempt
import logging
import json
from .models import Utilisateur
from django.http import JsonResponse
from .models import Utilisateur
from django.contrib.auth import logout
from django.shortcuts import get_object_or_404, redirect
from .models import ProjetForage, Prevision, Operation
import pandas as pd
import json
import math
import numpy as np
from django.http import HttpResponse
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from collections import defaultdict
from datetime import date
from .models import ProjetForage, Operation, Rapport,Prestataire

# Ajoutez cet encodeur JSON personnalisé au début de votre fichier views.py
class CustomJSONEncoder(json.JSONEncoder):
    def default(self, obj):
        if isinstance(obj, float) and (math.isnan(obj) or math.isinf(obj)):
            return None
        if isinstance(obj, np.float64) and (np.isnan(obj) or np.isinf(obj)):
            return None
        return super().default(obj)

# Ajoutez cette fonction d'aide dans votre fichier views.py
def json_response(data, status=200):
    """Helper pour renvoyer une réponse JSON qui gère correctement les valeurs NaN."""
    return HttpResponse(
        json.dumps(data, cls=CustomJSONEncoder),
        content_type='application/json',
        status=status
    )
def home(reqest):
    return HttpResponse("This is the home page")



@csrf_exempt
def add_user(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            nom = data.get('nom')
            prenom = data.get('prenom')
            email = data.get('email')
            password = data.get('password')
            role = data.get('role')

            # Validate required fields
            if not nom or not prenom or not email or not password or not role:
                return JsonResponse({"error": "Tous les champs sont obligatoires"}, status=400)

            # Check if user already exists
            if Utilisateur.objects.filter(email=email).exists():
                return JsonResponse({"error": "L'email existe déjà"}, status=400)

            # Create and save the new user with a hashed password
            user = Utilisateur(
                nom=nom,
                prenom=prenom,
                email=email,
                role=role
            )
            user.set_password(password)  # Hash the password
            user.save()


# Envoi de l'email
            subject = "Identifiants d'accès à votre espace Sonatrach"
            message = f"""
            Bonjour {prenom} {nom},
            
            Votre compte a été créé avec succès sur la plateforme interne de Sonatrach.
            
            Voici vos identifiants de connexion:
            🟠 Adresse email : {email}
            🟠 Mot de passe: {password}
            
            Pour des raisons de sécurité, nous vous invitons à modifier votre mot de passe dès votre première connexion.
            En cas de besoin, veuillez contacter notre support technique.

            Cordialement,
            L'équipe Technique de Sonatrach
            """
            
            send_mail(
                subject,
                message,
                settings.DEFAULT_FROM_EMAIL,
                [email],
                fail_silently=False,
            )

            return JsonResponse({
                "message": "Utilisateur créé avec succès",
                "user_id": user.id,
                "email": user.email,
                "role": user.role
            }, status=201)

        except json.JSONDecodeError:
            return JsonResponse({"error": "Invalid JSON data"}, status=400)

    return JsonResponse({"error": "Invalid request method"}, status=405)


@csrf_exempt
def login_user(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            email = data.get('email')
            password = data.get('password')

            logging.debug(f"Attempting login for email: {email}")

            try:
                user = Utilisateur.objects.get(email=email)
                
                # Use check_password instead of direct comparison
                if user.check_password(password):
                    logging.debug("Login successful")
                    return JsonResponse({
                        "message": "Login successful",
                        "user_id": user.id,
                        "email": user.email,
                        "role": user.role,
                        "nom": user.nom,
                        "prenom": user.prenom
                    }, status=200)
                else:
                    logging.debug("Password incorrect")
                    return JsonResponse({"error": "Invalid email or password"}, status=400)

            except Utilisateur.DoesNotExist:
                logging.debug(f"User not found: {email}")
                return JsonResponse({"error": "Invalid email or password"}, status=400)

        except json.JSONDecodeError:
            return JsonResponse({"error": "Invalid JSON data"}, status=400)

    return JsonResponse({"error": "Invalid request method"}, status=405)


@csrf_exempt
def user_logout(request):
    logout(request)  # This clears the session and logs out the user
    return redirect('/')  # Redirect to login page





'''

@csrf_exempt
def import_excel(request):
    if request.method != 'POST':
        return JsonResponse({"error": "Method not allowed"}, status=405)
        
    if not request.FILES.get('file'):
        return JsonResponse({"error": "No file uploaded"}, status=400)
    
    try:
        excel_file = request.FILES['file']
        user_id = request.POST.get('user_id')
        projet_id = request.POST.get('projet_id')
        probleme = request.POST.get('probleme', '')
        solution = request.POST.get('solution', '')
        
        # Vérification des champs requis
        if not user_id or not projet_id:
            return JsonResponse({"error": "User ID and Project ID are required"}, status=400)

        # Lecture du fichier Excel avec openpyxl
        wb = openpyxl.load_workbook(excel_file, data_only=True)
        sheet = wb.active
        
        # Champs à extraire
        target_fields = {
            "Depth @ 24h :": {"found": False, "value": ""},
            "Planned Day :": {"found": False, "value": ""},
            "Actual Day :": {"found": False, "value": ""},
            "PLANNED OPERATIONS:": {"found": False, "value": ""},
            "Daily Cost:": {"found": False, "value": ""}
        }
        
        # Fonction pour nettoyer les valeurs extraites
        def clean_value(value):
            if value is None:
                return ""
            
            # Convertir en chaîne
            value_str = str(value).strip()
            
            # Si c'est une référence à une formule (commence par '=')
            if value_str.startswith("='") and "'!" in value_str:
                return ""  # Ignorer les références de formules
                
            # Nettoyer les chaînes numériques
            if isinstance(value, (int, float)):
                return str(value)
                
            return value_str
        
        for row in sheet.iter_rows():
            row_values = []
            for cell in row:
                # Utiliser la valeur de la cellule, pas sa formule
                cell_value = cell.value
                row_values.append(clean_value(cell_value))
                
                # Chercher directement dans les cellules les champs cibles
                for field in target_fields:
                    if isinstance(cell_value, str) and field in cell_value:
                        # Vérifier si la valeur est dans la cellule suivante
                        col_idx = cell.column
                        if col_idx < len(row):
                            next_cell = row[col_idx]
                            if next_cell.value is not None:
                                target_fields[field]["value"] = clean_value(next_cell.value)
                                target_fields[field]["found"] = True
            
            # Recherche alternative dans la ligne complète
            row_text = "|".join([str(val) for val in row_values if val])
            for field in target_fields:
                if field in row_text and not target_fields[field]["found"]:
                    field_index = row_text.index(field)
                    remaining_text = row_text[field_index + len(field):]
                    if "|" in remaining_text:
                        value = remaining_text.split("|")[1].strip()
                        if value:
                            target_fields[field]["value"] = value
                            target_fields[field]["found"] = True
        
        # Recherche spécifique pour Daily Cost (peut être dans une autre feuille ou format)
        for sheet_name in wb.sheetnames:
            sheet = wb[sheet_name]
            for row in sheet.iter_rows():
                for cell in row:
                    if cell.value and isinstance(cell.value, str) and "Daily Cost" in cell.value:
                        # Chercher la valeur dans la cellule à droite
                        if cell.column < sheet.max_column:
                            next_cell = sheet.cell(row=cell.row, column=cell.column + 1)
                            if next_cell.value is not None:
                                cost_value = clean_value(next_cell.value)
                                if cost_value:
                                    target_fields["Daily Cost:"]["value"] = cost_value
                                    target_fields["Daily Cost:"]["found"] = True
        
        # Traitement des valeurs numériques
        profondeur = None
        if target_fields["Depth @ 24h :"]["value"]:
            try:
                profondeur = float(target_fields["Depth @ 24h :"]["value"].replace(',', '.'))
            except ValueError:
                profondeur = None
        
        cout = Decimal('0.00')
        if target_fields["Daily Cost:"]["value"]:
            try:
                # Nettoyer la valeur de coût (supprimer les caractères non numériques sauf point/virgule)
                cout_str = ''.join(c for c in target_fields["Daily Cost:"]["value"] if c.isdigit() or c in '.,')
                cout = Decimal(cout_str.replace(',', '.'))
            except (ValueError, InvalidOperation):
                cout = Decimal('0.00')
        
        jour_actuel = 0
        if target_fields["Actual Day :"]["value"]:
            try:
                jour_actuel = int(float(target_fields["Actual Day :"]["value"]))
            except ValueError:
                jour_actuel = 0
        
        jour_planifie = 0
        if target_fields["Planned Day :"]["value"]:
            try:
                jour_planifie = int(float(target_fields["Planned Day :"]["value"]))
            except ValueError:
                jour_planifie = 0
        
        # Création de l'objet Rapport avec fichier binaire
        rapport = Rapport(
            utilisateur_id=user_id,
            forage_projet_id=projet_id,
            date_creation=timezone.now().date(),
            phase="",
            operation=target_fields["PLANNED OPERATIONS:"]["value"],
            profondeur=profondeur,
            cout=cout,
            jour_actuel=jour_actuel,
            jour_planifie=jour_planifie,
            probleme=probleme,
            solution=solution,
            fichier_excel=excel_file.read()  # Stocké comme binaire
        )
        rapport.save()
        
        # ========== NOUVEAU CODE ==========
        # Récupération du projet et de sa prévision
        projet = projet_id
        print("ID du projet depuis le rapport :", projet)
        prevision = Prevision.objects.get(projet__id=projet)
        print("Prévision trouvée :", prevision)
        
        # Recherche de l'opération correspondante
        try:
            operation = Operation.objects.get(
                prevision=prevision,
                nom_operation=rapport.operation
            )
            
            # Mise à jour de la phase du rapport
            rapport.phase = operation.phase
            rapport.save()
            
            # Calcul de la différence de jours
            operation.temps_operation_actual += 1
            
            # Mise à jour de l'opération avec les valeurs actuelles
            operation.cout_operation_actual += rapport.cout
            operation.save()
            
        except Operation.DoesNotExist:
            # Si l'opération n'est pas trouvée, on laisse les valeurs par défaut
            pass
        # ========== FIN NOUVEAU CODE ==========
        
        return JsonResponse({
            "status": "success", 
            "rapport_id": rapport.id,
            "data": {
                "operation": rapport.operation,
                "profondeur": rapport.profondeur,
                "cout": str(rapport.cout),
                "jour_actuel": rapport.jour_actuel,
                "jour_planifie": rapport.jour_planifie,
                "date_creation": rapport.date_creation.strftime("%Y-%m-%d")
            }
        })
    
    except Exception as e:
        # Journalisation détaillée de l'erreur
        import traceback
        print(f"Erreur dans import_excel1: {str(e)}")
        print(traceback.format_exc())
        
        return JsonResponse({
            "status": "error",
            "message": f"Erreur: {str(e)}"
        }, status=500)
'''


@csrf_exempt
def import_excel(request):
    if request.method != 'POST':
        return JsonResponse({"error": "Method not allowed"}, status=405)
        
    if not request.FILES.get('file'):
        return JsonResponse({"error": "No file uploaded"}, status=400)
    
    try:
        excel_file = request.FILES['file']
        user_id = request.POST.get('user_id')
        projet_id = request.POST.get('projet_id')
        probleme = request.POST.get('probleme', '').strip()
        solution = request.POST.get('solution', '').strip()
        prestataire_id = request.POST.get('prestataire')
        if probleme and prestataire_id:
         increment_nb_probleme(prestataire_id)

        # Vérification des champs requis
        if not user_id or not projet_id:
            return JsonResponse({"error": "User ID and Project ID are required"}, status=400)

        # Lecture du fichier Excel avec openpyxl
        wb = openpyxl.load_workbook(excel_file, data_only=True)
        sheet = wb.active
        
        # Champs à extraire
        target_fields = {
            "Depth @ 24h :": {"found": False, "value": ""},
            "Planned Day :": {"found": False, "value": ""},
            "Actual Day :": {"found": False, "value": ""},
            "PLANNED OPERATIONS:": {"found": False, "value": ""},
            "PLANNED OPERATION:": {"found": False, "value": ""},  # Ajout de la variante sans 'S'
            "Daily Cost:": {"found": False, "value": ""}
        }
        
        # Fonction pour nettoyer les valeurs extraites
        def clean_value(value):
            if value is None:
                return ""
            
            # Convertir en chaîne
            value_str = str(value).strip()
            
            # Si c'est une référence à une formule (commence par '=')
            if value_str.startswith("='") and "'!" in value_str:
                return ""  # Ignorer les références de formules
                
            # Nettoyer les chaînes numériques
            if isinstance(value, (int, float)):
                return str(value)
            
            # Si c'est la chaîne 'None' ou 'null'
            if value_str.lower() in ('none', 'null'):
                return ""
                
            return value_str
        
        for row in sheet.iter_rows():
            row_values = []
            for cell in row:
                # Utiliser la valeur de la cellule, pas sa formule
                cell_value = cell.value
                row_values.append(clean_value(cell_value))
                
                # Chercher directement dans les cellules les champs cibles
                for field in target_fields:
                    if isinstance(cell_value, str) and field in cell_value:
                        # Vérifier si la valeur est dans la cellule suivante
                        col_idx = cell.column
                        if col_idx < len(row):
                            next_cell = row[col_idx]
                            if next_cell.value is not None:
                                target_fields[field]["value"] = clean_value(next_cell.value)
                                target_fields[field]["found"] = True
            
            # Recherche alternative dans la ligne complète
            row_text = "|".join([str(val) for val in row_values if val])
            for field in target_fields:
                if field in row_text and not target_fields[field]["found"]:
                    field_index = row_text.index(field)
                    remaining_text = row_text[field_index + len(field):]
                    if "|" in remaining_text:
                        value = remaining_text.split("|")[1].strip()
                        if value:
                            target_fields[field]["value"] = value
                            target_fields[field]["found"] = True
        
        # Recherche spécifique pour Daily Cost et Planned Operation (peut être dans une autre feuille ou format)
        for sheet_name in wb.sheetnames:
            sheet = wb[sheet_name]
            for row in sheet.iter_rows():
                for cell in row:
                    if cell.value and isinstance(cell.value, str):
                        # Recherche Daily Cost
                        if "Daily Cost" in cell.value:
                            # Chercher la valeur dans la cellule à droite
                            if cell.column < sheet.max_column:
                                next_cell = sheet.cell(row=cell.row, column=cell.column + 1)
                                if next_cell.value is not None:
                                    cost_value = clean_value(next_cell.value)
                                    if cost_value:
                                        target_fields["Daily Cost:"]["value"] = cost_value
                                        target_fields["Daily Cost:"]["found"] = True
                        
                        # Recherche Planned Operation (les deux variantes)
                        if "PLANNED OPERATION" in cell.value:
                            # Chercher la valeur dans la cellule à droite
                            if cell.column < sheet.max_column:
                                next_cell = sheet.cell(row=cell.row, column=cell.column + 1)
                                if next_cell.value is not None:
                                    op_value = clean_value(next_cell.value)
                                    if op_value:
                                        # Si c'est PLANNED OPERATIONS: avec S
                                        if "OPERATIONS" in cell.value:
                                            target_fields["PLANNED OPERATIONS:"]["value"] = op_value
                                            target_fields["PLANNED OPERATIONS:"]["found"] = True
                                        # Si c'est PLANNED OPERATION: sans S
                                        else:
                                            target_fields["PLANNED OPERATION:"]["value"] = op_value
                                            target_fields["PLANNED OPERATION:"]["found"] = True
                        
                        # Recherche directe spécifique pour le format comme dans l'image
                        if cell.value == "PLANNED OPERATION:":
                            # Lire toute la ligne pour trouver l'opération
                            for col_idx in range(cell.column + 1, sheet.max_column + 1):
                                op_cell = sheet.cell(row=cell.row, column=col_idx)
                                if op_cell.value and op_cell.value.strip():
                                    target_fields["PLANNED OPERATION:"]["value"] = str(op_cell.value).strip()
                                    target_fields["PLANNED OPERATION:"]["found"] = True
                                    break
        
        # Traitement des valeurs numériques
        profondeur = None
        if target_fields["Depth @ 24h :"]["value"]:
            try:
                profondeur = float(target_fields["Depth @ 24h :"]["value"].replace(',', '.'))
            except ValueError:
                profondeur = None
        
        cout = Decimal('0.00')
        if target_fields["Daily Cost:"]["value"]:
            try:
                # Nettoyer la valeur de coût (supprimer les caractères non numériques sauf point/virgule)
                cout_str = ''.join(c for c in target_fields["Daily Cost:"]["value"] if c.isdigit() or c in '.,')
                cout = Decimal(cout_str.replace(',', '.'))
            except (ValueError, InvalidOperation):
                cout = Decimal('0.00')
        
        jour_actuel = 0
        if target_fields["Actual Day :"]["value"]:
            try:
                jour_actuel = int(float(target_fields["Actual Day :"]["value"]))
            except ValueError:
                jour_actuel = 0
        
        jour_planifie = 0
        if target_fields["Planned Day :"]["value"]:
            try:
                jour_planifie = int(float(target_fields["Planned Day :"]["value"]))
            except ValueError:
                jour_planifie = 0
        
        # Déterminer l'opération (utiliser la valeur avec ou sans 'S')
        operation_value = ""
        if target_fields["PLANNED OPERATIONS:"]["value"]:
            operation_value = target_fields["PLANNED OPERATIONS:"]["value"]
        elif target_fields["PLANNED OPERATION:"]["value"]:
            operation_value = target_fields["PLANNED OPERATION:"]["value"]
        
        # Nettoyage et formattage de l'opération
        operation_value = operation_value.strip()
        
        # Afficher pour débogage
        print(f"Opération trouvée: '{operation_value}'")
        date_creation_str = request.POST.get('date_creation')
        prestataire_instance = None
        if prestataire_id:
            try:
                prestataire_instance = Prestataire.objects.get(id_prestataire=int(prestataire_id))
            except (ValueError, Prestataire.DoesNotExist):
                   return JsonResponse({"error": "Prestataire non trouvé ou ID invalide."}, status=400)
            else:
                prestataire_instance = None  # Ou gérer comme optionnel selon ton modèle
        # Création de l'objet Rapport avec fichier binaire
        rapport = Rapport(
            utilisateur_id=user_id,
            forage_projet_id=projet_id,
            date_creation = datetime.datetime.strptime(date_creation_str, "%Y-%m-%d").date(),
            phase="",
            operation=operation_value,
            profondeur=profondeur,
            cout=cout,
            jour_actuel=jour_actuel,
            jour_planifie=jour_planifie,
            probleme=probleme,
            solution=solution,
            fichier_excel=excel_file.read(),  # Stocké comme binaire
            prestataire=prestataire_instance
        )
        rapport.save()
        
         # Récupération du projet et de la prévision
        projet = projet_id
        prevision = Prevision.objects.get(projet__id=projet)

        try:
            operation = Operation.objects.get(
                prevision=prevision,
                nom_operation=rapport.operation
            )

            rapport.phase = operation.phase
            rapport.save()

            operation.temps_operation_actual += 1
            operation.cout_operation_actual += rapport.cout
            operation.save()

        except Operation.DoesNotExist:
            rapport.save()  # Sauvegarder même si l'opération n'existe pas


            

        phase_rapport=rapport.phase
        phase_search = phase_rapport.strip()
        phase_search = phase_rapport.strip()
        profondeur_obj = Profondeur.objects.filter(
            projet_id=projet_id, 
            phase__iexact=phase_search).first()
        print(f"Recherche profondeur avec projet_id={projet_id} (type {type(projet_id)}) et phase='{phase_search}'")

        if profondeur_obj:
            if rapport.profondeur is not None:
             if profondeur_obj.profondeur_reelle is None:
              profondeur_obj.profondeur_reelle = 0.0
        # Cette ligne doit être indentée au même niveau que le if précédent
            profondeur_obj.profondeur_reelle += rapport.profondeur
            profondeur_obj.save()

            
        return JsonResponse({
            "status": "success",
            "rapport_id": rapport.id,
            "data": {
                "operation": rapport.operation,
                "profondeur": rapport.profondeur,
                "cout": str(rapport.cout),
                "jour_actuel": rapport.jour_actuel,
                "jour_planifie": rapport.jour_planifie,
                "date_creation": rapport.date_creation.strftime("%Y-%m-%d")
            }
        })

    except Exception as e:
        return JsonResponse({
            "status": "error",
            "message": f"Erreur: {str(e)}"
        }, status=500)



def increment_nb_probleme(prestataire_id):
    try:
        prestataire = Prestataire.objects.get(id_prestataire=prestataire_id)
        prestataire.nb_problemes += 1
        prestataire.save()
        return True
    except Prestataire.DoesNotExist:
        return False

@csrf_exempt
@api_view(['POST'])
def increment_nb_resolution(request, prestataire_id):
    try:
        prestataire = Prestataire.objects.get(id_prestataire=prestataire_id)
        prestataire.nb_problemes_resolus += 1
        prestataire.save()
        return Response({"success": True})
    except Prestataire.DoesNotExist:
        return Response({"success": False, "error": "Prestataire introuvable."}, status=404)

from .models import Rapport

@csrf_exempt
@api_view(['GET'])
def check_last_problem(request, projet_id):
    """
    Vérifie si l'avant-dernier rapport du projet a un problème non résolu
    (pas le rapport qui vient d'être uploadé aujourd'hui)
    """
    try:
        # Vérifier que le projet existe
        projet = get_object_or_404(ProjetForage, id=projet_id)
        
        # Récupérer tous les rapports du projet ordonnés par date (plus récent en premier)
        rapports = Rapport.objects.filter(
            forage_projet=projet
        ).order_by('-date_creation', '-id')
        
        # Si moins de 2 rapports existent
        if rapports.count() < 2:
            return JsonResponse({
                'has_unresolved_problem': False,
                'message': 'Pas assez de rapports pour vérifier un problème précédent'
            })
        
        # Récupérer l'avant-dernier rapport (index 1)
        previous_rapport = rapports[1]
        
        # Vérifier si l'avant-dernier rapport a un problème
        has_problem = bool(previous_rapport.probleme and previous_rapport.probleme.strip())
        
        # Si pas de problème dans le rapport précédent
        if not has_problem:
            return JsonResponse({
                'has_unresolved_problem': False,
                'message': 'Aucun problème dans le rapport précédent'
            })
        
        # Si il y a un problème, on considère qu'il faut demander s'il est résolu
        # (peu importe s'il y a une solution écrite ou pas, car c'est juste une proposition)
        return JsonResponse({
            'has_unresolved_problem': True,
            'last_rapport_id': previous_rapport.id,
            'probleme': previous_rapport.probleme,
            'solution': previous_rapport.solution,
            'date_creation': previous_rapport.date_creation.isoformat(),
            'rapport_count': rapports.count(),
            'prestataire_id': previous_rapport.prestataire.id_prestataire if previous_rapport.prestataire else None,
            'prestataire_nom': previous_rapport.prestataire.nom_prestataire if previous_rapport.prestataire else None,
            'message': f'Vérification du rapport du {previous_rapport.date_creation}'
        })
        
    except Exception as e:
        return JsonResponse({
            'error': str(e),
            'has_unresolved_problem': False
        }, status=500)



# creer le rapport dans la base de données
# @csrf_exempt
'''
def creer_rapport(request):
    if request.method != 'POST':
        return JsonResponse({"error": "Method not allowed"}, status=405)
        
    try:
        # Récupération des données du formulaire
        fichier_excel = request.FILES.get('fichier_excel')
        probleme = request.POST.get('probleme', '')
        solution = request.POST.get('solution', '')
        projet_id = request.POST.get('projet_id')
        utilisateur_id = request.POST.get('utilisateur_id')
        
        # Validation des données requises
        if not all([fichier_excel, projet_id, utilisateur_id]):
            return JsonResponse({"error": "Données manquantes"}, status=400)
        
        # Extraction des données Excel
        wb = openpyxl.load_workbook(fichier_excel)
        sheet = wb.active
        
        target_fields = {
            "Depth @ 24h :": None,
            "Planned Day :": None,
            "Actual Day :": None,
            "PLANNED OPERATIONS:": None,
            "Daily Cost:": None
        }
        
        # Recherche des valeurs dans le fichier Excel
        for row in sheet.iter_rows(values_only=True):
            row_text = "|".join(str(cell).strip() for cell in row if cell is not None)
            
            for field in target_fields:
                if field in row_text:
                    remaining_text = row_text[row_text.index(field) + len(field):]
                    if "|" in remaining_text:
                        value = remaining_text.split("|")[1].strip()
                        if value:
                            target_fields[field] = value
        
        # Création du rapport
        rapport = Rapport.objects.create(
            utilisateur_id=utilisateur_id,
            forage_projet_id=projet_id,
            date_creation=timezone.now().date(),
            phase="",  # Comme spécifié
            operation=target_fields["PLANNED OPERATIONS:"],
            profondeur=float(target_fields["Depth @ 24h :"]) if target_fields["Depth @ 24h :"] else None,
            cout=float(target_fields["Daily Cost:"]) if target_fields["Daily Cost:"] else 0,
            jour_actuel=int(target_fields["Actual Day :"]) if target_fields["Actual Day :"] else 0,
            jour_planifie=int(target_fields["Planned Day :"]) if target_fields["Planned Day :"] else 0,
            probleme=probleme,
            solution=solution,
            fichier_excel=fichier_excel
        )
        



                # ========== NOUVEAU CODE ==========
        # Récupération du projet et de sa prévision
        projet = Rapport.forage_projet_id
        print("ID du projet depuis le rapport :", projet)
        prevision = Prevision.objects.get(projet__id=projet)
        print("Prévision trouvée :", prevision)
        
        # Recherche de l'opération correspondante
        try:
            operation = Operation.objects.get(
                prevision=prevision,
                nom_operation=rapport.operation
            )
            
            # Mise à jour de la phase du rapport
            rapport.phase = operation.phase
            rapport.save()
            
            # Calcul de la différence de jours
            diff_jours=diff_jours+1
            
            
            # Mise à jour de l'opération avec les valeurs actuelles
            operation.cout_operation_actual = rapport.cout
            operation.temps_operation_actual = diff_jours if diff_jours > 0 else 0
            operation.save()
            
        except Operation.DoesNotExist:
            # Si l'opération n'est pas trouvée, on laisse les valeurs par défaut
            pass
        # ========== FIN NOUVEAU CODE ==========
        
        return JsonResponse({
            "status": "success",
            "rapport_id": rapport.id,
            "data": {
                "phase": rapport.phase,
                "operation": rapport.operation,
                "profondeur": rapport.profondeur,
                "cout": rapport.cout,
                "jour_actuel": rapport.jour_actuel,
                "jour_planifie": rapport.jour_planifie
            }
        })
    

        return JsonResponse({
            "status": "success",
            "rapport_id": rapport.id,
            "data": {
                "phase": rapport.phase,
                "operation": rapport.operation,
                "profondeur": rapport.profondeur,
                "cout": rapport.cout,
                "jour_actuel": rapport.jour_actuel,
                "jour_planifie": rapport.jour_planifie
            }
        })
        
    except Exception as e:
        return JsonResponse({
            "status": "error",
            "error": str(e)
        }, status=500)    
    

'''

# recuperer la liste des inginieures
@csrf_exempt  
def get_ingenieurs(request):
    ingenieurs = Utilisateur.objects.filter(role='ingenieur')
    data = [{'id': i.id, 'nom': i.nom, 'prenom': i.prenom, 'email': i.email} for i in ingenieurs]
    return JsonResponse(data, safe=False)    


@csrf_exempt
def creer_projet_avec_prevision(request):
    if request.method == 'POST':
        try:
            print("\n=== DÉBUT DU TRAITEMENT ===")
            
            # 1. Vérification des données de base
            print("\n[1/5] Vérification des champs du formulaire...")
            required_fields = {
                'nom_projet': request.POST.get('nom_projet'),
                'lieu': request.POST.get('lieu'),
                'nom_puit': request.POST.get('nom_puit'),
                'ingenieur_id': request.POST.get('ingenieur_id'),
                'date_projet': request.POST.get('date_projet'),
                'affected_user': request.POST.get('affected_user'),
                'type_puit' : request.POST.get('nom_puit')
            }
            
            for field, value in required_fields.items():
                if not value:
                    print(f"ERREUR: Champ manquant - {field}")
                    return JsonResponse({'error': f'Le champ {field} est requis'}, status=400)
            
            if 'fichier_excel' not in request.FILES:
                print("ERREUR: Aucun fichier Excel fourni")
                return JsonResponse({'error': 'Un fichier Excel est requis'}, status=400)

            # 2. Création du projet
            print("\n[2/5] Création du projet...")
            projet = ProjetForage.objects.create(
                nom_projet=required_fields['nom_projet'],
                lieu=required_fields['lieu'],
                nom_puit=required_fields['nom_puit'],
                created_by_id=required_fields['ingenieur_id'],
                date_projet=required_fields['date_projet'],
                affected_user_id=request.POST.get('affected_user'),
                type_puit = request.POST.get('type_puit')
            )
            print(f"Projet créé - ID: {projet.id}")

            # 3. Lecture du fichier Excel et stockage en binaire
            print("\n[3/5] Lecture et stockage du fichier Excel...")
            fichier_excel = request.FILES['fichier_excel']
            fichier_contenu = fichier_excel.read()
            
            prevision = Prevision.objects.create(
                projet=projet,
                fichier_excel=fichier_contenu,
            )

            print("\n[4/5] Traitement du fichier Excel...")
            excel_bytes = io.BytesIO(fichier_contenu)
            df = pd.read_excel(excel_bytes)
            print("Colonnes détectées:", df.columns.tolist())
            
            # Vérification des colonnes requises
            required_columns = ['Phase', 'Event/activity', 'Cost', 'Days']
            missing_columns = [col for col in required_columns if col not in df.columns]
            if missing_columns:
                print(f"ERREUR: Colonnes manquantes - {missing_columns}")
                return JsonResponse({'error': f'Colonnes manquantes: {", ".join(missing_columns)}'}, status=400)

            operations = []
            profondeurs = []
            current_phase = None
            print("\nDétail du traitement ligne par ligne:")
            
            for index, row in df.iterrows():
                line_debug = f"Ligne {index + 2} - "
                
                # Gestion de la phase
                if pd.notna(row['Phase']):
                    current_phase = row['Phase']
                    line_debug += f"Phase: '{current_phase}' | "
                else:
                    line_debug += f"Phase: (vide, on garde '{current_phase}') | "
                
                # Extraction profondeur si colonne existe
                if 'depth' in df.columns and pd.notna(row.get('depth')) and current_phase:
                    try:
                        profondeurs.append(
                            Profondeur(
                                projet=projet,
                                phase=current_phase,
                                profondeur_prevue=float(row['depth'])
                            )
                        )
                        line_debug += f"Depth: {row['depth']} | "
                    except (ValueError, TypeError):
                        print(line_debug + "ERREUR: Conversion profondeur échouée")

                # Traitement des opérations
                if pd.isna(row['Event/activity']):
                    print(line_debug + "IGNORÉ - 'Event/activity' manquant")
                    continue
                    
                if pd.isna(row['Cost']):
                    print(line_debug + "IGNORÉ - 'Cost' est NaN")
                    continue
                
                try:
                    cout = float(row['Cost'])
                    jours = int(row['Days'])
                except (ValueError, TypeError):
                    print(line_debug + f"IGNORÉ - Données numériques invalides (Cost: {row['Cost']}, Days: {row['Days']})")
                    continue
                
                operations.append(
                    Operation(
                        prevision=prevision,
                        nom_operation=str(row['Event/activity']),
                        phase=current_phase if current_phase else '',
                        cout_operation_prev=cout,
                        temps_operation_prev=jours
                    )
                )
                
                print(line_debug + f"Opération: '{row['Event/activity']}'")

            # 5. Sauvegarde des données
            print(f"\n[5/5] Sauvegarde des données...")
            Operation.objects.bulk_create(operations)
            if profondeurs:
                Profondeur.objects.bulk_create(profondeurs)
            
            print("\n=== TRAITEMENT RÉUSSI ===")
            return JsonResponse({
                'message': 'Projet créé avec succès',
                'projet_id': projet.id,
                'operations_crees': len(operations),
                'profondeurs_crees': len(profondeurs),
                'lignes_ignorees': len(df) - len(operations)
            }, status=201)

        except Exception as e:
            print("\n=== ERREUR ===")
            print(f"Type: {type(e)}")
            print(f"Message: {str(e)}")
            print(f"Traceback: {traceback.format_exc()}")
            
            return JsonResponse({
                'error': str(e),
                'details': 'Voir les logs serveur pour plus de détails'
            }, status=400)
            


@csrf_exempt 
def get_prevision_by_projet(request, projet_id):
    if request.method == 'GET':
        try:
            prevision = Prevision.objects.get(projet_id=projet_id)

            if request.GET.get('data') == 'true':
                try:
                    excel_bytes = io.BytesIO(prevision.fichier_excel)
                    df = pd.read_excel(excel_bytes)
                    
                    # Tentative 1: Remplacer NaN avec None
                    df = df.replace({pd.NA: None})
                    df = df.where(pd.notna(df), None)
                    
                    # Convertir en dictionnaire
                    df_dict = df.to_dict(orient='records')
                    
                    data = {
                        'columns': df.columns.tolist(),
                        'excel_data': df_dict,
                    }
                    
                    # Conversion en JSON avec la méthode standard de Python
                    import json
                    json_str = json.dumps(data)
                    
                    # Approche brutale: Remplacer directement les occurrences de "NaN" dans la chaîne JSON
                    json_str = json_str.replace(': NaN', ': null')
                    print("Réponse JSON envoyée:", data)

                    # Renvoyer la réponse HTTP avec le JSON manipulé
                    from django.http import HttpResponse
                    return HttpResponse(json_str, content_type='application/json')

                except Exception as e:
                    from django.http import JsonResponse
                    import traceback
                    return JsonResponse({
                        'error': f"Erreur lecture Excel : {str(e)}",
                        'traceback': traceback.format_exc()
                    }, status=500)

            elif request.GET.get('download') == 'true':
             from django.http import HttpResponse
             import re

                # Nettoyer nom_projet et nom_puit pour enlever les caractères problématiques dans le nom de fichier
             nom_projet_clean = re.sub(r'[^\w\-]', '_', prevision.projet.nom_projet)
             nom_puit_clean = re.sub(r'[^\w\-]', '_', prevision.projet.nom_puit)

                # Construire le nom du fichier
             filename = f'rapport_prevision_projet.{nom_projet_clean}_projet.{nom_puit_clean}.xlsx'

             response = HttpResponse(
                    prevision.fichier_excel,
                    content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
                )
             response['Content-Disposition'] = f'attachment; filename="{filename}"'
             return response


            else:
                # Réponse basique sans Excel
                from django.http import JsonResponse
                data = {
                    'id': prevision.id,
                    'projet_id': prevision.projet_id,
                }
                return JsonResponse(data)

        except Prevision.DoesNotExist:
            from django.http import JsonResponse
            return JsonResponse({'error': 'Prévision non trouvée pour ce projet.'}, status=404)
        except Exception as e:
            from django.http import JsonResponse
            import traceback
            return JsonResponse({'error': str(e), 'traceback': traceback.format_exc()}, status=500)
    else:
        from django.http import JsonResponse
        return JsonResponse({'error': 'Méthode non autorisée.'}, status=405)

        



@csrf_exempt
def liste_projets(request):
    if request.method == 'GET':
        current_user_id = request.GET.get('current_user_id')

        if not current_user_id:
            return JsonResponse({'error': 'current_user_id is required'}, status=400)

        try:
            current_user = Utilisateur.objects.get(id=current_user_id)
        except Utilisateur.DoesNotExist:
            return JsonResponse({'error': 'Utilisateur non trouvé'}, status=404)

        if current_user.role == 'ingenieur':
            projets = ProjetForage.objects.filter(affected_user_id=current_user.id)
        elif current_user.role == 'chef':
            projets = ProjetForage.objects.filter(created_by_id=current_user.id)
        elif current_user.role == 'top_manager':
            projets = ProjetForage.objects.all()
        else:
            projets = ProjetForage.objects.none()

        projets = projets.select_related('prevision', 'created_by')  # Optimisation des requêtes

        data = []
        for projet in projets:
            data.append({
                'id': projet.id,
                'nom': projet.nom_projet,
                'lieu': projet.lieu,
                'puit': projet.nom_puit,
                'dateDebut': projet.date_projet.strftime('%Y-%m-%d'),
                'status': projet.status,
                'created_by': f"{projet.created_by.nom} {projet.created_by.prenom}"
            })

        return JsonResponse(data, safe=False)


# recuperer la liste des utilisateurs
@csrf_exempt
def liste_utilisateurs(request):
    if request.method == 'GET':
        current_user_id = request.GET.get('current_user_id')

        if current_user_id is not None:
            users = Utilisateur.objects.exclude(id=current_user_id)
        else:
            users = Utilisateur.objects.all()

        data = [
            {
                'id': user.id,
                'nom': user.nom,
                'prenom': user.prenom,
                'email': user.email,
                'role': user.role,
            }
            for user in users
        ]

        return JsonResponse(data, safe=False)

@csrf_exempt
@api_view(['PUT'])
def update_projet(request, pk):
    try:
        # Récupérer le projet avec l'ID spécifié
        projet = ProjetForage.objects.get(id=pk)  # Changé API_PROJETFORAGE en ProjetForage et ID en id
        
        # Mettre à jour le statut
        if 'status' in request.data:
            projet.status = request.data['status']  # Changé STATUS en status
            projet.save()
            
            return Response({
                'message': 'Statut mis à jour avec succès',
                'status': projet.status
            })
        else:
            return Response({
                'error': 'Le statut est requis'
            }, status=status.HTTP_400_BAD_REQUEST)
            
    except ProjetForage.DoesNotExist:
        return Response({
            'error': 'Projet non trouvé'
        }, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


#recuperer la liste des rapports d'un projet 
@csrf_exempt
def liste_rapports(request):
    if request.method == 'GET':
        rapports = Rapport.objects.all().order_by('-date_creation')
        print(f"Nombre de rapports trouvés : {rapports.count()}")
        data = []
        
        for rapport in rapports:
            print(f"Traitement du rapport {rapport.id}")
            data.append({
                'id': rapport.id,
                'operation': rapport.operation,
                'date': rapport.date_creation.strftime('%d %B %Y'),
                'fichier_excel': rapport.fichier_excel.url if rapport.fichier_excel else None
            })
        
        print(f"Données à retourner : {data}")
        return JsonResponse(data, safe=False)
    
@csrf_exempt
def get_rapports_projet(request, projet_id):
    """
    API pour récupérer la liste des rapports d'un projet donné.
    """
    if request.method == 'GET':
        try:
            projet = get_object_or_404(ProjetForage, id=projet_id)
            rapports = Rapport.objects.filter(forage_projet=projet).order_by('-date_creation')

            rapports_data = []
            for rapport in rapports:
                nom_rapport = {rapport.operation}
                date_formatee = rapport.date_creation.strftime('%d/%m/%Y')

                rapports_data.append({
                    'id': rapport.id,
                    'operation': rapport.operation,
                    'date': date_formatee,
                    'fichier_url': f"/api/rapports/{rapport.id}/telecharger/"
                })

            return JsonResponse(rapports_data, safe=False)
        
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)

    else:
        return JsonResponse({'error': 'Méthode non autorisée'}, status=405)

@api_view(['GET'])
def telecharger_rapport_excel(request, rapport_id):
    """
    API pour télécharger le fichier Excel d'un rapport
    """
    try:
        rapport = get_object_or_404(Rapport, id=rapport_id)
        
        # Prépare la réponse HTTP avec le fichier binaire
        response = HttpResponse(
            rapport.fichier_excel,
            content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        )
        
        # Définit le nom du fichier à télécharger
        date_str = rapport.date_creation.strftime('%Y%m%d')
        filename = f"rapport_{rapport.phase}_{date_str}.xlsx"
        response['Content-Disposition'] = f'attachment; filename="{filename}"'
        
        return response
    
    except Exception as e:
        return Response(
            {'error': str(e)}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
           
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from .models import Rapport

@api_view(['GET'])
def apercu_rapport(request, rapport_id):
    try:
        rapport = Rapport.objects.get(pk=rapport_id)

        # Construction manuelle des données à retourner
        data = {
            "id": rapport.id,
            "phase": rapport.phase,
            "operation": rapport.operation,
            "profondeur": rapport.profondeur,
            "cout": float(rapport.cout),
            "jour_actuel": rapport.jour_actuel,
            "jour_planifie": rapport.jour_planifie,
            "probleme": rapport.probleme,
            "solution": rapport.solution,
            "date_creation": rapport.date_creation.strftime("%Y-%m-%d"),
            "utilisateur": rapport.utilisateur.email,  # ajuster selon ton modèle
        }

        return Response(data)

    except Rapport.DoesNotExist:
        return Response({"error": "Rapport non trouvé"}, status=status.HTTP_404_NOT_FOUND)


@csrf_exempt
def change_password(request):
    if request.method != 'POST':
        return JsonResponse({"status": "error", "message": "Méthode non autorisée"}, status=405)
    
    try:
        data = json.loads(request.body)
        user_id = data.get('user_id')
        current_password = data.get('current_password')
        new_password = data.get('new_password')
        
        # Vérifier que tous les champs requis sont présents
        if not user_id or not current_password or not new_password:
            return JsonResponse({
                "status": "error", 
                "message": "Tous les champs sont obligatoires"
            }, status=400)
        
        # Récupérer l'utilisateur
        try:
            user = Utilisateur.objects.get(id=user_id)
        except Utilisateur.DoesNotExist:
            return JsonResponse({
                "status": "error", 
                "message": "Utilisateur non trouvé"
            }, status=404)
        
        # Vérifier le mot de passe actuel
        if not user.check_password(current_password):
            return JsonResponse({
                "status": "error", 
                "message": "Mot de passe actuel incorrect"
            }, status=400)
        
        # Mettre à jour le mot de passe
        user.set_password(new_password)
        user.save()
        
        return JsonResponse({
            "status": "success",
            "message": "Mot de passe modifié avec succès"
        })
        
    except json.JSONDecodeError:
        return JsonResponse({
            "status": "error", 
            "message": "Données JSON invalides"
        }, status=400)
    except Exception as e:
        return JsonResponse({
            "status": "error",
            "message": f"Une erreur est survenue: {str(e)}"
        }, status=500)


@csrf_exempt
def get_user(request, user_id):
    if request.method == 'GET':
        try:
            user = Utilisateur.objects.get(id=user_id)
            return JsonResponse({
                "id": user.id,
                "first_name": user.prenom,
                "last_name": user.nom,
                "email": user.email,
                "username": user.email.split('@')[0],  # Utiliser la partie avant @ comme nom d'utilisateur
                "role": user.role,
                "profile_image": None  # Vous pouvez ajouter cette fonctionnalité plus tard
            })
        except Utilisateur.DoesNotExist:
            return JsonResponse({"error": "Utilisateur non trouvé"}, status=404)
    
    return JsonResponse({"error": "Méthode non autorisée"}, status=405)


@csrf_exempt
def update_user(request, user_id):
    if request.method == 'PUT':
        try:
            data = json.loads(request.body)
            user = Utilisateur.objects.get(id=user_id)
            
            # Update user fields if they exist in the request data
            if 'nom' in data:
                user.nom = data['nom']
            if 'prenom' in data:
                user.prenom = data['prenom']
            if 'email' in data:
                # Check if email already exists for another user
                if Utilisateur.objects.filter(email=data['email']).exclude(id=user_id).exists():
                    return JsonResponse({"error": "L'email existe déjà"}, status=400)
                user.email = data['email']
            if 'role' in data:
                user.role = data['role']
            
            user.save()
            
            return JsonResponse({
                "message": "Utilisateur mis à jour avec succès",
                "user": {
                    "id": user.id,
                    "nom": user.nom,
                    "prenom": user.prenom,
                    "email": user.email,
                    "role": user.role
                }
            })
        except Utilisateur.DoesNotExist:
            return JsonResponse({"error": "Utilisateur non trouvé"}, status=404)
        except json.JSONDecodeError:
            return JsonResponse({"error": "Données JSON invalides"}, status=400)
        except Exception as e:
            return JsonResponse({"error": str(e)}, status=500)
    
    return JsonResponse({"error": "Méthode non autorisée"}, status=405)

@csrf_exempt
def calculer_progression_projet(projet_id):
    """
    Calcule la progression du projet basée principalement sur les jours écoulés,
    en tenant compte des phases du projet et des opérations réalisées.
    """
    projet = ProjetForage.objects.get(id=projet_id)
    prevision = projet.prevision
    operations = list(Operation.objects.filter(prevision=prevision).order_by('id'))
    rapports = Rapport.objects.filter(forage_projet=projet).order_by('date_creation', 'jour_actuel')

    def normaliser_phase(phase):
        phase = phase.strip()
        if phase.endswith("''"):
            phase = phase.replace("''", '"')
        if "1/4" in phase:
            phase = phase.replace(" 1/4", ".25\"")
        if "1/2" in phase:
            phase = phase.replace(" 1/2", ".5\"")
        if not phase.endswith('"') and not phase.endswith("'"):
            phase += '"'
        return phase

    # Check if project is completed
    projet_termine = getattr(projet, 'status', None) == 'termine' or getattr(projet, 'statut', None) == 'Terminé'
    
    # Récupération des jours effectifs du projet
    jours_effectifs = len(set(r.jour_actuel for r in rapports if r.jour_actuel))
    print(f"Jours effectifs travaillés: {jours_effectifs}")
    print(f"Projet terminé: {projet_termine}")

    # Récupération de la durée prévue du projet (en jours)
    duree_totale_prevue = sum(op.temps_operation_prev for op in operations)
    print(f"Durée totale prévue: {duree_totale_prevue} jours")

    if duree_totale_prevue == 0:
        # If project is completed, return 100% even with no planned duration
        if projet_termine:
            return 100.0, {"26\"": 25.0, "16\"": 25.0, "12.25\"": 25.0, "8.5\"": 25.0}
        return 0.0, {"26\"": 0.0, "16\"": 0.0, "12.25\"": 0.0, "8.5\"": 0.0}

    # Opérations rapportées et par phase
    operations_rapportees = list(dict.fromkeys(r.operation for r in rapports if r.operation))
    print(f"Opérations rapportées: {operations_rapportees}")
    
    # Dernière opération rapportée
    dernier_rapport = rapports.last()
    derniere_operation = dernier_rapport.operation if dernier_rapport else None
    print(f"Dernière opération: {derniere_operation}")

    # Regrouper les opérations par phase
    operations_par_phase = defaultdict(list)
    for op in operations:
        phase_normalisee = normaliser_phase(op.phase)
        operations_par_phase[phase_normalisee].append(op)
    
    # Calculer le temps prévu par phase
    phases_fixes = ['26"', '16"', '12.25"', '8.5"']
    temps_prevu_par_phase = {phase: sum(op.temps_operation_prev for op in operations_par_phase.get(phase, [])) 
                           for phase in phases_fixes}
    print(f"Temps prévu par phase: {temps_prevu_par_phase}")

    # Récupérer les rapports par opération et par phase
    rapports_par_operation = {}
    for op_name in operations_rapportees:
        rapports_par_operation[op_name] = [r for r in rapports if r.operation == op_name]
    
    # Déterminer la phase actuelle
    phase_actuelle = None
    if derniere_operation:
        for op in operations:
            if op.nom_operation == derniere_operation:
                phase_actuelle = normaliser_phase(op.phase)
                break
    
    print(f"Phase actuelle: {phase_actuelle}")

    # Calculer les jours réels par phase
    jours_par_phase = {phase: 0 for phase in phases_fixes}
    
    for op_name, rapports_op in rapports_par_operation.items():
        # Trouver la phase de cette opération
        phase_op = None
        for op in operations:
            if op.nom_operation == op_name:
                phase_op = normaliser_phase(op.phase)
                break
        
        if phase_op in phases_fixes:
            # Compter les jours uniques pour cette opération
            jours_uniques = len(set(r.jour_actuel for r in rapports_op if r.jour_actuel))
            jours_par_phase[phase_op] += jours_uniques
    
    print(f"Jours réels par phase: {jours_par_phase}")

    # If project is completed, return 100% with all phases completed
    if projet_termine:
        progression_par_phase = {phase: 25.0 for phase in phases_fixes}
        progression_totale = 100.0
        
        print("===== Résultat de la progression du projet (TERMINÉ) =====")
        print("Projet ID:", projet_id)
        print("Jours effectifs / Durée prévue:", jours_effectifs, "/", duree_totale_prevue)
        print("Progression totale:", progression_totale, "%")
        print("Progression par phase:", progression_par_phase)
        print("=========================================================")
        
        return progression_totale, progression_par_phase

    # Calculer la progression par phase
    progression_par_phase = {}
    progression_totale = 0.0
    
    for i, phase in enumerate(phases_fixes):
        temps_prevu = temps_prevu_par_phase.get(phase, 0)
        jours_reels = jours_par_phase.get(phase, 0)
        is_derniere_phase = (i == len(phases_fixes) - 1)  # Phase 8.5" est la dernière
        
        if temps_prevu == 0:
            # Si aucun temps prévu, vérifier si des phases ultérieures sont commencées
            if any(jours_par_phase.get(phases_fixes[j], 0) > 0 for j in range(i+1, len(phases_fixes))):
                progression_phase = 25.0  # Phase considérée terminée
            else:
                progression_phase = 0.0
        else:
            # Calcul basé sur les jours
            progression_brute = min(jours_reels / temps_prevu, 1.0)
            
            # Règles d'ajustement
            if any(jours_par_phase.get(phases_fixes[j], 0) > 0 for j in range(i+1, len(phases_fixes))):
                # Si une phase ultérieure a commencé, cette phase est considérée terminée
                progression_phase = 25.0
            elif i > 0 and progression_par_phase.get(phases_fixes[i-1], 0) < 25.0:
                # Si la phase précédente n'est pas terminée, limiter la progression
                progression_phase = min(progression_brute * 25.0, 
                                      progression_par_phase.get(phases_fixes[i-1], 0) * 0.8)
            else:
                progression_phase = progression_brute * 25.0
            
            # Bonus pour les phases qui ont dépassé le temps prévu mais qui ont des opérations suivantes
            if jours_reels > temps_prevu and phase != phases_fixes[-1] and jours_par_phase.get(phases_fixes[i+1], 0) > 0:
                # La phase est terminée car la suivante a commencé
                progression_phase = 25.0
        
        # Limiter la dernière phase à maximum 24.99% si le projet n'est pas terminé
        if is_derniere_phase and not projet_termine:
            progression_phase = min(progression_phase, 24.99)
        
        progression_par_phase[phase] = round(progression_phase, 2)
        progression_totale += progression_phase
    
    # Ajustement final : progression ne peut pas dépasser la proportion de jours écoulés plus une marge
    progression_temps = min(jours_effectifs / max(duree_totale_prevue, 1) * 100, 100)
    marge_progression = 15  # Marge de 15% pour permettre d'avancer plus vite que prévu
    
    if progression_totale > progression_temps + marge_progression:
        facteur_ajustement = (progression_temps + marge_progression) / progression_totale
        for phase in progression_par_phase:
            progression_par_phase[phase] = round(progression_par_phase[phase] * facteur_ajustement, 2)
        progression_totale = round(progression_totale * facteur_ajustement, 2)
    
    # Garantir que la progression totale ne dépasse pas 100% et reste sous 100% si non terminé
    if not projet_termine:
        # Limiter la progression totale à maximum 99.99% si le projet n'est pas terminé
        progression_totale = min(round(progression_totale, 2), 99.99)
    else:
        progression_totale = min(round(progression_totale, 2), 100.0)
    
    print("===== Résultat de la progression du projet =====")
    print("Projet ID:", projet_id)
    print("Jours effectifs / Durée prévue:", jours_effectifs, "/", duree_totale_prevue)
    print("Progression totale:", progression_totale, "%")
    print("Progression par phase:", progression_par_phase)
    print("===============================================")

    return progression_totale, progression_par_phase

@api_view(['GET'])
def get_progression_totale(request, projet_id):
    try:
        progression_totale, _ = calculer_progression_projet(projet_id)
        return Response({"projet_id": projet_id, "progression_totale": progression_totale})
    except ProjetForage.DoesNotExist:
        return Response({"error": "Projet non trouvé"}, status=404)



from collections import defaultdict
from rest_framework.decorators import api_view
from rest_framework.response import Response

@api_view(['GET']) 
def get_project_details(request, projet_id):
    try:
        projet = ProjetForage.objects.get(id=projet_id)
        prevision = projet.prevision
        operations = Operation.objects.filter(prevision=prevision)
        
        # Get depths for this project
        profondeurs = Profondeur.objects.filter(projet=projet)
        profondeurs_dict = {p.phase: {'prevue': p.profondeur_prevue, 'reelle': p.profondeur_reelle} 
                           for p in profondeurs}

        progression_totale, progression_par_phase = calculer_progression_projet(projet_id)

        def normaliser_phase(phase):
            phase = phase.strip()
            if phase.endswith("''"):
                phase = phase.replace("''", '"')
            if "1/4" in phase:
                phase = phase.replace(" 1/4", ".25\"")
            if "1/2" in phase:
                phase = phase.replace(" 1/2", ".5\"")
            if not phase.endswith('"') and not phase.endswith("'"):
                phase = phase + '"'
            return phase

        operations_par_phase = defaultdict(list)
        for op in operations:
            phase_normalisee = normaliser_phase(op.phase)
            operations_par_phase[phase_normalisee].append(op)

        phases_fixes_bdd = ['26\'\'', '16\'\'', '12.25', '8.5']
        phases_normalisees = [normaliser_phase(phase) for phase in phases_fixes_bdd]
        
        phase_display_names = {
            '26"': 'Phase 26"', 
            '16"': 'Phase 16"', 
            '12.25"': 'Phase 12" 1/4', 
            '8.5"': 'Phase 8" 1/2'
        }

        phases_data = []
        for idx, phase_normalisee in enumerate(phases_normalisees):
            ops = operations_par_phase.get(phase_normalisee, [])

            # Coûts planifiés = somme des cout_operation_prev
            montant_plan = sum(op.cout_operation_prev or 0 for op in ops)
            # Coûts actuels = somme des cout_operation_actual
            montant_actual = sum(op.cout_operation_actual or 0 for op in ops)

            # Durées planifiées = somme des temps_operation_prev
            duree_plan = sum(op.temps_operation_prev or 0 for op in ops)
            # Durées actuelles = somme des temps_operation_actual
            duree_actual = sum(op.temps_operation_actual or 0 for op in ops)

            # Get depth information for this phase
            # First, find the matching key in profondeurs_dict by normalizing phase names
            profondeur_key = None
            for key in profondeurs_dict.keys():
                if normaliser_phase(key) == phase_normalisee:
                    profondeur_key = key
                    break
            
            # Default values
            profondeur_prevue = 0
            profondeur_reelle = None
            
            # If we found a matching phase in the profondeurs data
            if profondeur_key:
                profondeur_prevue = profondeurs_dict[profondeur_key]['prevue']
                profondeur_reelle = profondeurs_dict[profondeur_key]['reelle']
    
            progress_raw = progression_par_phase.get(phase_normalisee, 0.0)
            progress_on_100 = progress_raw * 4 if progress_raw > 0 else 0.0
            progress_on_100 = min(progress_on_100, 100.0)

            phases_data.append({
                "name": phase_display_names.get(phase_normalisee, f"Phase {phase_normalisee}"),
                "number": idx + 1,
                "montant": f"{montant_actual} DA",
                "progress": progress_on_100,
                "cost": float(montant_actual),
                "planCost": float(montant_plan),
                "actualCost": float(montant_actual),
                "planDuration": duree_plan,
                "actualDuration": duree_actual,
                "plannedDepth": profondeur_prevue,
                "actualDepth": profondeur_reelle,
            })

        cost_history = [
            {"month": m, "cost": float(i * 5000)} for i, m in enumerate([
                "Jan", "Fév", "Mar", "Avr", "Mai", "Juin",
                "Juil", "Août", "Sep", "Oct", "Nov", "Déc"
            ])
        ]

        return Response({
            "id": projet.id,
            "title": projet.nom_projet,
            "description": f"Puit : {projet.nom_puit}, Lieu : {projet.lieu}",
            "status": projet.status,
            "lieu": projet.lieu,
            "progression_totale": progression_totale,
            "phases": phases_data,
            "costHistory": cost_history,         
            "date": projet.date_projet
        })

    except ProjetForage.DoesNotExist:
        return Response({"error": "Projet non trouvé"}, status=404)
    except Exception as e:
        print(f"Erreur dans get_project_details: {str(e)}")
        return Response({"error": f"Une erreur est survenue: {str(e)}"}, status=500)
    




    
def get_daily_costs(request):
    # Récupérer le paramètre de période (mois-année) depuis la requête
    period = request.GET.get('period', None)
    projet_id = request.GET.get('projet_id', None)
    
    try:
        if period:
            year, month = map(int, period.split('-'))
            start_date = datetime.date(year, month, 1)
            
            # Déterminer le dernier jour du mois
            if month == 12:
                end_date = datetime.date(year + 1, 1, 1) - datetime.timedelta(days=1)
            else:
                end_date = datetime.date(year, month + 1, 1) - datetime.timedelta(days=1)
        else:
            # Par défaut, utiliser le mois courant
            today = datetime.date.today()
            
            start_date = datetime.date(today.year, today.month, 1)
            if today.month == 12:
                end_date = datetime.date(today.year + 1, 1, 1) - datetime.timedelta(days=1)
            else:
                end_date = datetime.date(today.year, today.month + 1, 1) - datetime.timedelta(days=1)
        
        # Base query
        query = Rapport.objects.filter(date_creation__gte=start_date, date_creation__lte=end_date)
        
        # Filtrer par projet si spécifié
        if projet_id:
            query = query.filter(forage_projet_id=projet_id)
        
        # Agréger les coûts par jour
        daily_costs = query.annotate(
            day=TruncDay('date_creation')
        ).values('day').annotate(
            total_cost=Sum('cout')
        ).order_by('day')
        
        # Calculer le coût total du mois
        total_month_cost = query.aggregate(Sum('cout'))['cout__sum'] or 0
        
        # Formater les données pour le frontend
        formatted_data = []
        for entry in daily_costs:
            formatted_data.append({
                'day': entry['day'].day,  # Jour du mois (nombre)
                'date': entry['day'].strftime('%Y-%m-%d'),  # Date complète
                'cost': float(entry['total_cost'])  # Conversion Decimal en float pour JSON
            })
        
        # Obtenir la liste des périodes disponibles (mois avec des rapports)
        available_periods = Rapport.objects.dates('date_creation', 'month', order='DESC')
        periods_list = []
        for date in available_periods:
            period_value = f"{date.year}-{date.month}"
            period_label = date.strftime('%B %Y')
            periods_list.append({
                'value': period_value,
                'label': period_label
            })

            
        
        return JsonResponse({
            'success': True,
            'data': formatted_data,
            'totalMonthCost': float(total_month_cost),
            'availablePeriods': periods_list
        })
    
    except Exception as e:
        return JsonResponse({
            'success': False,
            'error': str(e)
        }, status=400)
    


def get_phase_costs(request, projet_id):
    try:
        # Récupérer la prévision du projet
        prevision = Prevision.objects.get(projet_id=projet_id)
        
        # Agrégation des coûts par phase
        operations = Operation.objects.filter(prevision=prevision)
        
        # Calcul des coûts réels par phase
        phase_costs_actual = operations.values('phase').annotate(
            total_actual=Sum('cout_operation_actual')
        ).order_by('phase')
        
        # Calcul des coûts prévus par phase (optionnel)
        phase_costs_prev = operations.values('phase').annotate(
            total_prev=Sum('cout_operation_prev')
        ).order_by('phase')
        
        # Calcul du coût total réel
        total_actual = sum(item['total_actual'] for item in phase_costs_actual)
        
        # Préparation des données pour le frontend
        data = []
        for phase in phase_costs_actual:
            phase_name = phase['phase']
            actual_cost = phase['total_actual']
            
            # Trouver le coût prévu correspondant (optionnel)
            prev_cost = next(
                (item['total_prev'] for item in phase_costs_prev 
                 if item['phase'] == phase_name), 
                Decimal('0.00')
            )
            
            data.append({
                'phase': phase_name,
                'actual_cost': float(actual_cost),
                'prev_cost': float(prev_cost),
                'percentage': float((actual_cost / total_actual) * 100) if total_actual > 0 else 0
            })
        
        response_data = {
            'success': True,
            'data': data,
            'total_actual': float(total_actual),
            'total_prev': float(sum(item['total_prev'] for item in phase_costs_prev)),
        }
        
        return JsonResponse(response_data)
        
    except Prevision.DoesNotExist:
        return JsonResponse({
            'success': False,
            'error': 'Aucune prévision trouvée pour ce projet'
        }, status=404)
    

#get prestataire
@csrf_exempt
def liste_prestataires(request):
    prestataires = Prestataire.objects.all()

    data = []
    for p in prestataires:
        data.append({
            'id': p.id_prestataire,
            'nom': p.nom_prestataire,
            'specialite': p.specialite,
            'localisation': p.localisation,
            'contact': p.contact_personne,
            'date_collaboration': p.date_collaboration.strftime('%Y-%m-%d') if p.date_collaboration else None,
            'nb_problemes': p.nb_problemes,
            'nb_problemes_resolus': p.nb_problemes_resolus,
            'date_creation': p.date_creation.strftime('%Y-%m-%d') if p.date_creation else None
        })

    return JsonResponse(data, safe=False)



#creer un prestataire
@api_view(['POST'])
@csrf_exempt
def ajouter_prestataire(request):
    print("DATA REÇUE:", request.data)

    try:
        prestataire = Prestataire.objects.create(
            nom_prestataire=request.data.get("nom_prestataire", ""),
            specialite=request.data.get("specialite", ""),
            localisation=request.data.get("localisation", ""),
            contact_personne=request.data.get("contact_personne", ""),
            date_collaboration=request.data.get("date_collaboration"),  # doit être "YYYY-MM-DD"
            nb_problemes=request.data.get("nb_problemes", 0),
            nb_problemes_resolus=request.data.get("nb_problemes_resolus", 0),
        )
        print("Prestataire créé:", prestataire)
        return Response({"message": "Ajout réussi"}, status=201)
    except Exception as e:
        print("Erreur serveur:", e)
        return Response({"error": str(e)}, status=500)
