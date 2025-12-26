
# 🛠️ Guurso Backend Docker Setup Guide

**Author:** Ali Muhumed  
**Date:** 2025-11-07  

A comprehensive guide for setting up **Django + Celery + PostgreSQL + Redis** using Docker Compose. Includes troubleshooting, common commands, and lessons learned.

---

<details>
<summary>📂 Project Structure</summary>

```
guurso-backend/
├── manage.py
├── guurso/
├── account/
├── Pipfile
├── Pipfile.lock
├── Dockerfile
├── .dockerignore
├── docker-compose.yml
├── docker-compose.prod.yml
├── entrypoint.sh
├── .env
├── .env.production
├── README.md
```

Project path (WSL Ubuntu):  
`/home/kick-ecosystem/python/django/guurso-backend`
</details>

---

<details>
<summary>⚙️ Docker Basics</summary>

- **Image:** Template defining how your app runs.  
- **Container:** Running instance of an image.  
- **Dockerfile:** Instructions to build an image.  
- **docker-compose.yml:** Defines and runs multi-container stacks.  
- **.dockerignore:** Prevents unwanted files from entering the image.  
- **Volume:** Persistent/shared data (e.g., database).  
- **Network:** Allows containers to communicate.
</details>

---

<details>
<summary>🐳 Dockerfile</summary>

```dockerfile
FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends     build-essential libpq-dev netcat-openbsd &&     rm -rf /var/lib/apt/lists/*

RUN pip install --no-cache-dir pipenv

COPY Pipfile Pipfile.lock /app/
RUN pipenv install --system --deploy --ignore-pipfile

COPY . /app
RUN chmod +x /app/entrypoint.sh

RUN useradd --create-home appuser && chown -R appuser /app
USER appuser

EXPOSE 8000

ENTRYPOINT ["/app/entrypoint.sh"]
CMD ["gunicorn", "guurso.wsgi:application", "--bind", "0.0.0.0:8000"]
```
</details>

---

<details>
<summary>📄 .dockerignore</summary>

```
__pycache__
*.pyc
*.pyo
*.pyd
.env
.venv
venv/
*.sqlite3
.git
.gitignore
node_modules/
media/
```
</details>

---

<details>
<summary>🚀 entrypoint.sh</summary>

```bash
#!/usr/bin/env bash
set -e

echo "Waiting for PostgreSQL..."
until nc -z $DB_HOST $DB_PORT; do
  sleep 1
done
echo "PostgreSQL started"

echo "Running migrations..."
python manage.py migrate --noinput

echo "Collecting static files..."
python manage.py collectstatic --noinput

exec "$@"
```

> Make executable:  
> `chmod +x entrypoint.sh`
</details>

---

<details>
<summary>🔑 Environment Variables</summary>

**.env (development)**

```
DEBUG=1
SECRET_KEY=your_local_secret_key
DJANGO_ALLOWED_HOSTS=*
DATABASE_URL=postgres://guurso:guurso@db:5432/guurso
```

**.env.production (production)**

```
DEBUG=0
SECRET_KEY=your_production_secret_key
DJANGO_ALLOWED_HOSTS=guurso.com,www.guurso.com
DATABASE_URL=postgres://guurso:supersecurepassword@db:5432/guurso
```
</details>

---

<details>
<summary>📝 Docker Compose (Development)</summary>

```yaml
version: "3.9"

services:
  web:
    build: .
    command: python manage.py runserver 0.0.0.0:8000
    volumes:
      - .:/app
    ports:
      - "8000:8000"
    env_file:
      - .env
    depends_on:
      - db

  db:
    image: postgres:15
    environment:
      POSTGRES_DB: guurso
      POSTGRES_USER: guurso
      POSTGRES_PASSWORD: guurso
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```
</details>

---

<details>
<summary>📝 Docker Compose (Production)</summary>

```yaml
version: "3.9"

services:
  web:
    build: .
    command: gunicorn guurso.wsgi:application --bind 0.0.0.0:8000
    ports:
      - "8000:8000"
    env_file:
      - .env.production
    restart: always
    depends_on:
      - db

  db:
    image: postgres:15
    environment:
      POSTGRES_DB: guurso
      POSTGRES_USER: guurso
      POSTGRES_PASSWORD: supersecurepassword
    volumes:
      - postgres_data:/var/lib/postgresql/data
    restart: always

volumes:
  postgres_data:
```
</details>

---

<details>
<summary>🏗️ Build & Run (Development)</summary>

```bash
cd ~/python/django/guurso-backend
docker compose up --build
# Access: http://localhost:8000
docker compose exec web bash
python manage.py createsuperuser
```
</details>

---

<details>
<summary>⚡ Run Production Mode</summary>

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml up --build -d
docker compose exec web python manage.py migrate
docker compose logs -f web
```
</details>

---

<details>
<summary>📌 Common Docker Commands</summary>

```bash
# when added new seerice and reset it
docker compose down -v --remove-orphans
docker compose up --build

# Stop and remove all containers and volumes
docker compose down -v --rmi all --remove-orphans

# Rebuild everything without cache
docker compose build --no-cache

# Start fresh
docker compose up

# Stop all containers
docker compose down

# Start containers and rebuild
docker compose up --build

#docker remove orphans
docker compose down --remove-orphans

#docker remove volumes
docker compose down -v   

# docker remove old images
docker image prune -a

# docker remove old network
docker image prune -a


# View running containers
docker ps

# View logs
docker logs -f <container_id>

# Remove unused containers/images
docker system prune -a

#remove docker system safely
docker system prune -a --volumes


#Prune ALL BuildKit caches
docker builder prune -a


# Enter running web container
docker compose exec web bash

# Redis CLI
docker compose exec redis redis-cli

# entrypoint execute
chmod +x frontend/entrypoint.sh

```
</details>

---

<details>
<summary>💡 Important Notes</summary>

✅ Always include `.dockerignore`  
✅ Never commit `.env` or `.env.production`  
✅ Use non-root user for security  
✅ Run migrations after build  
✅ For production, set `DEBUG=0` and correct `ALLOWED_HOSTS`  
✅ Collect static files using `collectstatic`  
✅ Always rebuild (`docker compose up --build`) after Dockerfile changes
</details>

---

<details>
<summary>🎯 Next Steps (Optional)</summary>

- Add Nginx container to serve static files in production  
- Push built image to Docker Hub or GitHub Container Registry  
- Add CI/CD pipeline to build and deploy automatically
</details>

--- 

<details>
<summary>🧩 Connect the Dots</summary>

Dockerfile → Builds environment (Python, dependencies)  
entrypoint.sh → Runs migrations, collects static files, starts app  
docker-compose.yml → Runs web + database containers together  
.env → Local dev configuration  
.env.production → Production configuration  
.dockerignore → Keeps builds clean and secure
</details>

---

<details>
<summary>📝 Troubleshooting & Lessons Learned</summary>

1. DB Credentials: Always supply `POSTGRES_USER` and `POSTGRES_PASSWORD` to Django & Celery.  
2. Celery “no destination” error: Usually Redis connection issue → check `CELERY_BROKER_URL`.  
3. DB not ready: Use netcat (`nc`) in entrypoint to wait for DB.  
4. Netcat package: Install `netcat-openbsd` in Debian/Ubuntu containers.  
5. Pipenv issues: Remove `Pipfile.lock` and `__pycache__` to fix conflicts.  
6. Volumes: Mount only in development; copy files in production image.  
7. Docker Compose networks: Use service names (`db`, `redis`) instead of IPs.  
8. Patience: Debugging Docker + Django + Celery can take hours; keep logs handy.
</details>
