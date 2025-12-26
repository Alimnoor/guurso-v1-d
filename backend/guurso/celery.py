import os
from celery import Celery

# import redis
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'guurso.settings')
app = Celery('guurso')
app.config_from_object('django.conf:settings', namespace='CELERY')
app.autodiscover_tasks()