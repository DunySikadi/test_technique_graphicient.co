from django.http import JsonResponse


class RequireUserIdMiddleware:

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        user_id = request.META.get("HTTP_X_USER_ID", "").strip()
        if not user_id:
            return JsonResponse(
                {
                    "error": "InvalidPayloadError",
                    "message": "X-User-Id header is required",
                },
                status=400,
            )
        request.user_id = user_id
        return self.get_response(request)
