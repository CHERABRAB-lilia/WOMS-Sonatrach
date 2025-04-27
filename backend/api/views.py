import traceback
from django.http import HttpResponse
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.contrib.auth.hashers import check_password
from django.contrib.auth.models import User
import logging
import json
from .models import Utilisateur

import pandas as pd
from django.views.decorators.csrf import csrf_exempt

from django.views.decorators.csrf import csrf_exempt

import openpyxl
from django.views.decorators.csrf import csrf_exempt
from django.contrib.auth.hashers import check_password
from django.contrib.auth.models import User
import logging
import json
from .models import Utilisateur
from django.http import JsonResponse
from .models import Utilisateur

from .models import ProjetForage, Prevision, Operation
import pandas as pd

def home(reqest):
    return HttpResponse("This is the home page")

@csrf_exempt
def login_user(request):
    if request.method == 'POST':
        data = json.loads(request.body)
        email = data.get('email')
        password = data.get('password')

        logging.debug(f"Attempting to login with email: {email}")

        try:
            user = Utilisateur.objects.get(email=email)
            logging.debug(f"User found: {user}")

            if user.mdp == password:
                return JsonResponse({
                    "message": "Login successful",
                    "user": email,
                    "role": user.role  # Just return the role as stored
                }, status=200)
            else:
                return JsonResponse({"error": "Invalid email or password"}, status=400)

        except Utilisateur.DoesNotExist:
            logging.debug(f"User with email {email} not found")
            return JsonResponse({"error": "Invalid email or password"}, status=400)

    return JsonResponse({"error": "Invalid request method"}, status=400)




@csrf_exempt
def import_excel(request):
    if request.method != 'POST':
        return JsonResponse({"error": "Method not allowed"}, status=405)
        
    if not request.FILES.get('file'):
        return JsonResponse({"error": "No file uploaded"}, status=400)
    
    try:
        excel_file = request.FILES['file']
        data = parse_complex_excel(excel_file)  # Get raw data
        cleaned_data = clean_excel_data(data)    # Remove empty values
        return JsonResponse({"status": "success", "data": cleaned_data})
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)

def parse_complex_excel(file):
    wb = openpyxl.load_workbook(file)
    sheet = wb.active
    return [
        [str(cell) if cell is not None else "" for cell in row] 
        for row in sheet.iter_rows(values_only=True)
    ]

def clean_excel_data(data):
    """Remove empty rows/columns and NaN-like values"""
    cleaned = []
    for row in data:
        # Filter out empty strings and None
        filtered_row = {
            f"col_{idx}": val 
            for idx, val in enumerate(row) 
            if val not in ("", None, "nan", "NaN", "None")
        }
        if filtered_row:  # Only keep non-empty rows
            cleaned.append(filtered_row)
    return cleaned


@csrf_exempt
def import_excel(request):
    if request.method != 'POST':
        return JsonResponse({"error": "Method not allowed"}, status=405)
        
    if not request.FILES.get('file'):
        return JsonResponse({"error": "No file uploaded"}, status=400)
    
    try:
        excel_file = request.FILES['file']
        wb = openpyxl.load_workbook(excel_file)
        sheet = wb.active
        
        # Configuration des champs à rechercher
        target_fields = {
            "Depth @ 24h :": {"found": False, "value": ""},
            "Planned Day :": {"found": False, "value": ""},
            "Actual Day :": {"found": False, "value": ""},
            "PLANNED OPERATIONS:": {"found": False, "value": ""},
            "Daily Cost:": {"found": False, "value": ""}
        }
        
        # Stratégie de recherche améliorée
        for row in sheet.iter_rows(values_only=True):
            row_text = "|".join([str(cell).strip() for cell in row if cell is not None])
            print("Exemple de ligne traitée:", row_text) 
            # Recherche pour chaque champ
            for field in target_fields:
                if field in row_text:
                    field_index = row_text.index(field)
                    remaining_text = row_text[field_index + len(field):]
                    
                    # Extraction de la valeur (premier élément non vide après le label)
                    if "|" in remaining_text:
                        value = remaining_text.split("|")[1].strip()
                        if value:  # Ne prend que les valeurs non vides
                            target_fields[field]["value"] = value
                            target_fields[field]["found"] = True
        
        # Formatage du résultat
        response_data = [{"label": field, "value": target_fields[field]["value"]} 
                        for field in target_fields]
        
        return JsonResponse({
            "status": "success", 
            "data": response_data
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

            # 3. Création de la prévision
            print("\n[3/5] Création de la prévision...")
            prevision = Prevision.objects.create(
                projet=projet,
                fichier_excel=request.FILES['fichier_excel']
            )
            print(f"Prévision créée - ID: {prevision.id}")

            # 4. Lecture et traitement du fichier Excel
            print("\n[4/5] Traitement du fichier Excel...")
            df = pd.read_excel(prevision.fichier_excel)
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