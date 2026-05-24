from rest_framework.response import Response


def paginated_response(queryset, serializer_class, request):
    try:
        page = max(1, int(request.query_params.get("page", 1)))
        page_size = min(
            100,
            max(1, int(request.query_params.get("pageSize", 20)))
        )
    except (ValueError, TypeError):
        page = 1
        page_size = 20

    total = queryset.count()
    start = (page - 1) * page_size
    items = queryset[start:start + page_size]

    return Response(
        {
            "items": serializer_class(items, many=True).data,
            "total": total,
            "page": page,
            "pageSize": page_size,
        }
    )
