FROM python:3.11-slim

# Variáveis de ambiente essenciais
ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    PIP_NO_CACHE_DIR=1

# Directory de trabalho
WORKDIR /app

# Cria virtual environment
RUN python -m venv /venv
ENV PATH="/venv/bin:$PATH"

# Copia requirements e instala dependências
COPY requirements.txt .
RUN python -m pip install --upgrade pip && \
    python -m pip install -r requirements.txt

# Copia o projeto
COPY . .

# Expõe porta
EXPOSE 8000

# Comando para desenvolvimento
CMD ["python", "manage.py", "runserver", "0.0.0.0:8000"]