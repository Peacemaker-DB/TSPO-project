from functools import lru_cache
from typing import List, Literal

from fastapi import FastAPI
from pydantic import BaseModel, Field
from transformers import pipeline


MODEL_NAME = "seara/rubert-tiny2-russian-sentiment"


app = FastAPI(
    title="NLP Service",
    description="Local NLP service for Russian review sentiment analysis.",
    version="2.0.0",
)


class Criterion(BaseModel):
    id: int
    name: str
    keywords: List[str]
    type: Literal["positive", "negative"]
    weight: float = Field(gt=0)


class AnalyzeRequest(BaseModel):
    text: str
    criteria: List[Criterion]


@lru_cache(maxsize=1)
def get_sentiment_model():
    """
    Загружает обученную модель один раз при первом обращении.

    Модель:
    seara/rubert-tiny2-russian-sentiment

    Классы модели:
    - neutral
    - positive
    - negative

    Почему lru_cache:
    без кэша модель загружалась бы при каждом запросе,
    что очень медленно и бессмысленно.
    """

    return pipeline(
        task="sentiment-analysis",
        model=MODEL_NAME,
        tokenizer=MODEL_NAME,
        device=-1,  # CPU
        truncation=True,
        max_length=512,
    )


@app.get("/health")
def health():
    return {
        "status": "ok",
        "service": "nlp-service",
        "model": MODEL_NAME,
    }


@app.post("/analyze")
def analyze(payload: AnalyzeRequest):
    """
    Анализирует отзыв по критериям администратора.

    Важно:
    модель определяет sentiment всего текста,
    а keywords критерия определяют, относится ли отзыв к этому критерию.

    Если критерий не упоминается:
    score = 50
    sentiment = neutral

    Это соответствует договоренности проекта:
    null считается нейтральной оценкой 50/100.
    """

    text = payload.text.strip()
    normalized_text = normalize_text(text)

    model_result = predict_sentiment(text)

    results = []

    for criterion in payload.criteria:
        criterion_is_mentioned = has_criterion_mention(
            normalized_text=normalized_text,
            criterion=criterion,
        )

        if not criterion_is_mentioned:
            score = 50
            sentiment = "neutral"
            model_confidence = None
            model_label = None
        else:
            model_label = model_result["label"]
            model_confidence = model_result["score"]

            score = sentiment_to_score(
                model_label=model_label,
                model_confidence=model_confidence,
                criterion_type=criterion.type,
            )

            sentiment = score_to_sentiment(score)

        results.append({
            "criterion_id": criterion.id,
            "score": score,
            "sentiment": sentiment,
            "weight": criterion.weight,
            "criterion_mentioned": criterion_is_mentioned,
            "model_label": model_label,
            "model_confidence": model_confidence,
        })

    return {
        "model": MODEL_NAME,
        "results": results,
    }


def normalize_text(text: str) -> str:
    """
    Простая нормализация для поиска ключевых слов.
    Нейросеть получает исходный текст, а не нормализованный.
    """

    return " ".join(text.lower().replace("ё", "е").split())


def normalize_keyword(keyword: str) -> str:
    return " ".join(keyword.lower().replace("ё", "е").split())


def has_criterion_mention(normalized_text: str, criterion: Criterion) -> bool:
    """
    Проверяет, упоминается ли критерий в отзыве.

    Для MVP используем простое вхождение ключевых слов/фраз.
    Это можно улучшить позже:
    - лемматизацией;
    - морфологией;
    - embeddings;
    - fuzzy matching.
    """

    for keyword in criterion.keywords:
        normalized_keyword = normalize_keyword(keyword)

        if normalized_keyword and normalized_keyword in normalized_text:
            return True

    return False


def predict_sentiment(text: str) -> dict:
    """
    Возвращает результат обученной модели.

    Пример результата:
    {
        "label": "positive",
        "score": 0.93
    }
    """

    if not text:
        return {
            "label": "neutral",
            "score": 1.0,
        }

    model = get_sentiment_model()

    result = model(text)[0]

    label = str(result["label"]).lower()
    confidence = float(result["score"])

    if label not in {"positive", "neutral", "negative"}:
        label = "neutral"

    return {
        "label": label,
        "score": confidence,
    }


def sentiment_to_score(
    model_label: str,
    model_confidence: float,
    criterion_type: Literal["positive", "negative"],
) -> int:
    """
    Переводит результат модели в score 0-100.

    Для positive-критерия:
    - positive => высокий score
    - neutral  => около 50
    - negative => низкий score

    Для negative-критерия:
    - negative => низкий score, потому что негативный критерий найден
    - neutral  => около 50
    - positive => высокий score

    Вес критерия здесь не применяется.
    Вес применяется позже в Analytics Service.
    """

    confidence = max(0.0, min(1.0, model_confidence))

    if model_label == "neutral":
        return 50

    if criterion_type == "positive":
        if model_label == "positive":
            return confidence_to_positive_score(confidence)

        if model_label == "negative":
            return confidence_to_negative_score(confidence)

    if criterion_type == "negative":
        if model_label == "negative":
            return confidence_to_negative_score(confidence)

        if model_label == "positive":
            return confidence_to_positive_score(confidence)

    return 50


def confidence_to_positive_score(confidence: float) -> int:
    """
    confidence 0.50 -> около 70
    confidence 1.00 -> 100
    """

    return round(50 + confidence * 50)


def confidence_to_negative_score(confidence: float) -> int:
    """
    confidence 0.50 -> около 25
    confidence 1.00 -> 0
    """

    return round(50 - confidence * 50)


def score_to_sentiment(score: int) -> Literal["positive", "neutral", "negative"]:
    if score >= 70:
        return "positive"

    if score < 40:
        return "negative"

    return "neutral"


"""
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. Пересобрать nlp-service:

   docker compose build nlp-service

2. Запустить nlp-service:

   docker compose up -d nlp-service

3. Проверить health:

   curl.exe http://localhost:8004/health

4. При первом запуске модель будет скачана.
   После этого она будет использоваться из локального кэша Docker-контейнера.

5. Проверить positive:

   curl.exe -X POST http://localhost:8004/analyze `
     -H "Content-Type: application/json" `
     -d "{\"text\":\"Очень вкусная еда и хорошее обслуживание\",\"criteria\":[{\"id\":1,\"name\":\"Вкусная еда\",\"keywords\":[\"еда\",\"вкусная\"],\"type\":\"positive\",\"weight\":2.0}]}"

6. Проверить negative:

   curl.exe -X POST http://localhost:8004/analyze `
     -H "Content-Type: application/json" `
     -d "{\"text\":\"Еда плохая, обслуживание ужасное, заказ ждали долго\",\"criteria\":[{\"id\":1,\"name\":\"Долгое ожидание\",\"keywords\":[\"долго\",\"ждали\"],\"type\":\"negative\",\"weight\":1.5}]}"

7. Проверить neutral по отсутствующему критерию:

   curl.exe -X POST http://localhost:8004/analyze `
     -H "Content-Type: application/json" `
     -d "{\"text\":\"Хорошая атмосфера\",\"criteria\":[{\"id\":1,\"name\":\"Вкусная еда\",\"keywords\":[\"еда\",\"кухня\"],\"type\":\"positive\",\"weight\":2.0}]}"

8. Если keyword критерия не найден, должен вернуться:
   score = 50
   sentiment = neutral
   criterion_mentioned = false
"""