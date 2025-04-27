from django.apps import AppConfig
import os

class ApiConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'api'



# apps.py


class YourAppNameConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'your_app_name'

    def ready(self):
        if os.environ.get('RUN_MAIN'):
            from .views import extract_excel_data
            print("\n=== Extraction automatique au démarrage ===")
            data = extract_excel_data("1.xlsx")
            print(data)