from django.utils import timezone
from rest_framework import permissions, routers, serializers, viewsets

from .models import Article, StoreLocation
from django.urls import path
from rest_framework.views import APIView
from rest_framework.response import Response


class ArticleSummarySerializer(serializers.ModelSerializer):
    class Meta:
        model = Article
        fields = ['slug', 'title', 'summary', 'kind', 'cover', 'cover_alt', 'published_at']


class ArticleDetailSerializer(ArticleSummarySerializer):
    class Meta(ArticleSummarySerializer.Meta):
        fields = ArticleSummarySerializer.Meta.fields + ['body']


class ArticleViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [permissions.AllowAny]
    lookup_field = 'slug'

    def get_queryset(self):
        queryset = Article.objects.filter(published_at__lte=timezone.now())
        kind = self.request.query_params.get('kind')
        return queryset.filter(kind=kind) if kind else queryset

    def get_serializer_class(self):
        return ArticleDetailSerializer if self.action == 'retrieve' else ArticleSummarySerializer


router = routers.DefaultRouter()
router.register('articles', ArticleViewSet, basename='article')
class StoreLocationSerializer(serializers.ModelSerializer):
    class Meta:
        model = StoreLocation
        fields = ['name', 'address', 'maps_url', 'opening_hours', 'phone']

class StoreAdminPermission(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'ADM'

class StoreLocationView(APIView):
    def get_permissions(self):
        return [permissions.AllowAny()] if self.request.method == 'GET' else [StoreAdminPermission()]

    def get(self, request):
        store = StoreLocation.objects.first()
        return Response(StoreLocationSerializer(store).data if store else {'name': 'SDR Plants', 'address': 'Geratiganabele, Samandur Post, Hosur Main Road, Anekal-562106', 'maps_url': 'https://www.google.com/maps/search/?api=1&query=Geratiganabele%2C+Samandur+Post%2C+Hosur+Main+Road%2C+Anekal+562106', 'opening_hours': '', 'phone': '9019039530'})

    def patch(self, request):
        store, _ = StoreLocation.objects.get_or_create(pk=1)
        serializer = StoreLocationSerializer(store, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

urlpatterns = [path('store-location/', StoreLocationView.as_view())] + router.urls
