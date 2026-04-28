from fastapi import FastAPI
from pydantic import BaseModel
from typing import List, Literal


app = FastAPI(
    title="NLP Service",
    description="Local NLP service for review analysis.",
    version="1.0.0",
)


class Criterion(BaseModel):
    id: int
    name: str
    keywords: List[str]
    type: Literal["positive", "negative"]
    weight: float


class AnalyzeRequest(BaseModel):
    text: str
    criteria: List[Criterion]


@app.get("/health")
def health():
    return {
        "status": "ok",
        "service": "nlp-service",
    }


@app.post("/analyze")
def analyze(payload: AnalyzeRequest):
    """
    Временная заглушка анализа.

    Сейчас сервис просто проверяет наличие ключевых слов в тексте.
    Полная NLP-логика будет добавлена позже.

    Если ключевое слово найдено:
    - positive criterion дает score 80
    - negative criterion дает score 20

    Если ключевое слово не найдено:
    - score 50, потому что по договоренности null считается нейтральной оценкой.
    """

    normalized_text = payload.text.lower()

    results = []

    for criterion in payload.criteria:
        keyword_found = any(
            keyword.lower() in normalized_text
            for keyword in criterion.keywords
        )

        if not keyword_found:
            score = 50
            sentiment = "neutral"
        elif criterion.type == "positive":
            score = 80
            sentiment = "positive"
        else:
            score = 20
            sentiment = "negative"

        results.append({
            "criterion_id": criterion.id,
            "score": score,
            "sentiment": sentiment,
            "weight": criterion.weight,
        })

    return {
        "results": results,
    }


"""
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. После запуска docker compose открыть:
   http://localhost:8004/health

2. Ожидаемый ответ:
   {
     "status": "ok",
     "service": "nlp-service"
   }

3. Проверка анализа:
   curl -X POST http://localhost:8004/analyze ^
     -H "Content-Type: application/json" ^
     -d "{\"text\":\"Очень хорошее обслуживание\",\"criteria\":[{\"id\":1,\"name\":\"Хорошее обслуживание\",\"keywords\":[\"обслуживание\"],\"type\":\"positive\",\"weight\":2.0}]}"

4. Ожидаемо вернется score 80, потому что слово 'обслуживание' найдено.
"""