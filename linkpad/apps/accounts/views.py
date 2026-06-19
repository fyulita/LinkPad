import json

from django.contrib.auth import authenticate, get_user_model, login, logout
from django.contrib.auth.decorators import login_required
from django.http import JsonResponse
from django.middleware.csrf import get_token
from django.views.decorators.cache import never_cache
from django.views.decorators.csrf import csrf_protect, ensure_csrf_cookie
from django.views.decorators.http import require_GET, require_POST


def user_payload(user):
    return {
        "id": user.id,
        "username": user.username,
        "display_name": user.get_full_name() or user.username,
    }


@require_GET
@never_cache
@ensure_csrf_cookie
def csrf_view(request):
    return JsonResponse({"csrftoken": get_token(request)})


@require_GET
def session_view(request):
    if not request.user.is_authenticated:
        return JsonResponse({"authenticated": False, "user": None})

    return JsonResponse({"authenticated": True, "user": user_payload(request.user)})


@require_POST
@csrf_protect
def login_view(request):
    try:
        body = json.loads(request.body or "{}")
    except json.JSONDecodeError:
        return JsonResponse({"detail": "Invalid request body."}, status=400)

    username = body.get("username")
    password = body.get("password")

    if not username or not password:
        return JsonResponse({"detail": "Username and password are required."}, status=400)

    user = authenticate(request, username=username, password=password)
    if user is None:
        return JsonResponse({"detail": "Invalid username or password."}, status=401)

    login(request, user)
    return JsonResponse({"authenticated": True, "user": user_payload(user), "csrftoken": get_token(request)})


@require_POST
@csrf_protect
def logout_view(request):
    if not request.user.is_authenticated:
        return JsonResponse({"detail": "Not authenticated."}, status=401)

    logout(request)
    return JsonResponse({"authenticated": False})


@require_GET
@login_required
def users_view(request):
    query = request.GET.get("q", "").strip()
    users = get_user_model().objects.exclude(id=request.user.id).order_by("username")
    if query:
        users = users.filter(username__icontains=query)

    return JsonResponse({
        "users": [
            {"id": user.id, "username": user.username, "display_name": user.get_full_name() or user.username}
            for user in users[:8]
        ]
    })
