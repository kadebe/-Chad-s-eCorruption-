INSTALLED_APPS = [
    # ... other apps
    'rest_framework',
    'corsheaders',
    'core',
]

MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',  # <- Add this at the top
    # ... other middleware
]

# Allow all origins for development only. Tighten this for production.
CORS_ALLOW_ALL_ORIGINS = True