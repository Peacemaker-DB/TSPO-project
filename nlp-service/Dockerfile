FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt

COPY app ./app

CMD ["uvicorn", "app.main:app", "--host=0.0.0.0", "--port=8000"]

# ИНСТРУКЦИЯ ПРОВЕРКИ:
#
# 1. Сервис запускается внутри Docker на порту 8000.
# 2. Наружу он будет проброшен как localhost:8004.
# 3. После запуска проверить:
#    http://localhost:8004/health