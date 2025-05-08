import base64
import io
from django.utils import timezone 
from decimal import Decimal
import traceback
from django.http import HttpResponse
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.contrib.auth.hashers import check_password
from django.contrib.auth.models import User
import logging
import json
from .models import Rapport, Utilisateur
import pandas as pd
import openpyxl
from django.views.decorators.csrf import csrf_exempt
from django.contrib.auth.models import User
import logging
import json
from .models import Utilisateur
from django.http import JsonResponse
from .models import Utilisateur
from .models import ProjetForage, Prevision, Operation
import pandas as pd
import json
import math
import numpy as np
from django.http import HttpResponse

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
                if check_password(password, user.mdp):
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

        if not user_id or not projet_id:
            return JsonResponse({"error": "User ID and Project ID are required"}, status=400)

        # Charger le fichier Excel pour lecture des données
        wb = openpyxl.load_workbook(excel_file)
        sheet = wb.active

        target_fields = {
            "Depth @ 24h :": {"found": False, "value": ""},
            "Planned Day :": {"found": False, "value": ""},
            "Actual Day :": {"found": False, "value": ""},
            "PLANNED OPERATIONS:": {"found": False, "value": ""},
            "Daily Cost:": {"found": False, "value": ""}
        }

        for row in sheet.iter_rows(values_only=True):
            row_text = "|".join([str(cell).strip() for cell in row if cell is not None])
            for field in target_fields:
                if field in row_text:
                    field_index = row_text.index(field)
                    remaining_text = row_text[field_index + len(field):]
                    if "|" in remaining_text:
                        value = remaining_text.split("|")[1].strip()
                        if value:
                            target_fields[field]["value"] = value
                            target_fields[field]["found"] = True

        # Lire le fichier comme binaire
        excel_file.seek(0)  # repositionner le curseur du fichier
        excel_bytes = excel_file.read()

        rapport = Rapport(
            utilisateur_id=user_id,
            forage_projet_id=projet_id,
            date_creation=timezone.now().date(),
            phase="",
            operation=target_fields["PLANNED OPERATIONS:"]["value"],
            profondeur=float(target_fields["Depth @ 24h :"]["value"]) if target_fields["Depth @ 24h :"]["value"] else None,
            cout=Decimal(target_fields["Daily Cost:"]["value"].replace(',', '.')) if target_fields["Daily Cost:"]["value"] else Decimal('0.00'),
            jour_actuel=int(target_fields["Actual Day :"]["value"]) if target_fields["Actual Day :"]["value"] else 0,
            jour_planifie=int(target_fields["Planned Day :"]["value"]) if target_fields["Planned Day :"]["value"] else 0,
            probleme=probleme,
            solution=solution,
            fichier_excel=excel_bytes  # Enregistrement en binaire
        )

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
            "message": f"Erreu r: {str(e)}"
        }, status=500)










@csrf_exempt
def import_excel1(request):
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
        wb = openpyxl.load_workbook(excel_file)
        sheet = wb.active
        
        # Champs à extraire
        target_fields = {
            "Depth @ 24h :": {"found": False, "value": ""},
            "Planned Day :": {"found": False, "value": ""},
            "Actual Day :": {"found": False, "value": ""},
            "PLANNED OPERATIONS:": {"found": False, "value": ""},
            "Daily Cost:": {"found": False, "value": ""}
        }
        
        for row in sheet.iter_rows(values_only=True):
            row_text = "|".join([str(cell).strip() for cell in row if cell is not None])
            for field in target_fields:
                if field in row_text:
                    field_index = row_text.index(field)
                    remaining_text = row_text[field_index + len(field):]
                    if "|" in remaining_text:
                        value = remaining_text.split("|")[1].strip()
                        if value:
                            target_fields[field]["value"] = value
                            target_fields[field]["found"] = True

        # Création de l'objet Rapport avec fichier binaire
        rapport = Rapport(
            utilisateur_id=user_id,
            forage_projet_id=projet_id,
            date_creation=timezone.now().date(),
            phase="",
            operation=target_fields["PLANNED OPERATIONS:"]["value"],
            profondeur=float(target_fields["Depth @ 24h :"]["value"]) if target_fields["Depth @ 24h :"]["value"] else None,
            cout=Decimal(target_fields["Daily Cost:"]["value"].replace(',', '.')) if target_fields["Daily Cost:"]["value"] else Decimal('0.00'),
            jour_actuel=int(target_fields["Actual Day :"]["value"]) if target_fields["Actual Day :"]["value"] else 0,
            jour_planifie=int(target_fields["Planned Day :"]["value"]) if target_fields["Planned Day :"]["value"] else 0,
            probleme=probleme,
            solution=solution,
            fichier_excel=excel_file.read()  # Stocké comme binaire
        )
        rapport.save()
        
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


    


# creer le rapport dans la base de données
# @csrf_exempt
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
            phase="12",  # Comme spécifié
            operation=target_fields["PLANNED OPERATIONS:"],
            profondeur=float(target_fields["Depth @ 24h :"]) if target_fields["Depth @ 24h :"] else None,
            cout=float(target_fields["Daily Cost:"]) if target_fields["Daily Cost:"] else 0,
            jour_actuel=int(target_fields["Actual Day :"]) if target_fields["Actual Day :"] else 0,
            jour_planifie=int(target_fields["Planned Day :"]) if target_fields["Planned Day :"] else 0,
            probleme=probleme,
            solution=solution,
            fichier_excel=fichier_excel
        )
        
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

# recuperer la liste des inginieures
@csrf_exempt  
def get_ingenieurs(request):
    ingenieurs = Utilisateur.objects.filter(role='ingenieur')
    data = [{'id': i.id, 'nom': i.nom, 'prenom': i.prenom, 'email': i.email} for i in ingenieurs]
    return JsonResponse(data, safe=False)    


#creer le projet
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
                'date_projet': request.POST.get('date_projet')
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
                date_projet=required_fields['date_projet']
            )
            print(f"Projet créé - ID: {projet.id}")
            # 3. Lecture du fichier Excel et stockage en binaire
            print("\n[3/5] Lecture et stockage du fichier Excel...")
            fichier_excel = request.FILES['fichier_excel']
            fichier_contenu = fichier_excel.read()  # Lire le contenu binaire
            
            # Création de la prévision avec le fichier binaire
            prevision = Prevision.objects.create(
                projet=projet,
                fichier_excel=fichier_contenu,
            )
            print("\n[4/5] Traitement du fichier Excel...")
            # Utiliser BytesIO pour lire le contenu binaire sans fichier temporaire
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
            current_phase = None
            print("\nDétail du traitement ligne par ligne:")
            
            for index, row in df.iterrows():
                line_debug = f"Ligne {index + 2} - "
                
                # Gestion de la phase (cellules fusionnées)
                if pd.notna(row['Phase']):
                    current_phase = row['Phase']
                    line_debug += f"Phase: '{current_phase}' | "
                else:
                    line_debug += f"Phase: (vide, on garde '{current_phase}') | "
                
                # Vérification des données obligatoires
                if pd.isna(row['Event/activity']):
                    print(line_debug + "IGNORÉ - 'Event/activity' manquant")
                    continue
                    
                # Vérification spécifique pour le coût NaN
                if pd.isna(row['Cost']):
                    print(line_debug + "IGNORÉ - 'Cost' est NaN")
                    continue
                
                try:
                    cout = float(row['Cost'])
                    jours = int(row['Days'])
                except (ValueError, TypeError):
                    print(line_debug + f"IGNORÉ - Données numériques invalides (Cost: {row['Cost']}, Days: {row['Days']})")
                    continue
                
                # Création de l'opération
                operation = Operation(
                    prevision=prevision,
                    nom_operation=str(row['Event/activity']),
                    phase=current_phase if current_phase else '',
                    cout_operation_prev=cout,
                    temps_operation_prev=jours
                )
                operations.append(operation)
                
                line_debug += f"Opération: '{operation.nom_operation}' | Cout: {cout} | Jours: {jours}"
                print(line_debug)

            # 5. Sauvegarde des opérations
            print(f"\n[5/5] Sauvegarde des {len(operations)} opérations...")
            Operation.objects.bulk_create(operations)
            
            print("\n=== TRAITEMENT RÉUSSI ===")
            return JsonResponse({
                'message': 'Projet créé avec succès',
                'projet_id': projet.id,
                'operations_crees': len(operations),
                'lignes_ignorees': len(df) - len(operations)  # Ajout du nombre de lignes ignorées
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
        
# recuperer la liste des projets
@csrf_exempt
def liste_projets(request):
    if request.method == 'GET':
        projets = ProjetForage.objects.all().select_related('prevision')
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