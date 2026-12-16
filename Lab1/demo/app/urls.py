from django.urls import path
from . import views

urlpatterns = [
    path('', views.home, name='home'),
    path('login/', views.login_view, name='login'),
    path('loading/', views.loading, name='loading'),
    path('register/', views.register_view, name='register'),
    path('galerie/', views.galerie, name='galerie'),
    path('bootstrap-gallery/', views.bootstrap_gallery, name='bootstrap-gallery'),
    path('chatbot/', views.chatbot, name='chatbot'),
    path('universities/', views.universities, name='universities'),
    path('joke-api/', views.joke_api, name='joke-api'),
    path('submit-review/', views.submit_review, name='submit_review'),
    path('update-review/<int:review_id>/', views.update_review, name='update_review'),
    path('delete-review/<int:review_id>/', views.delete_review, name='delete_review'),
]