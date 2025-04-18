from django.http import HttpResponse
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.contrib.auth.hashers import check_password
from django.contrib.auth.models import User
import logging
import json
from .models import Utilisateur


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
