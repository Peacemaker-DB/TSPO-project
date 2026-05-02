import { useEffect, useState } from "react";
import axiosClient from "../../axios-client.js";
import "../../styles.css";

export default function RestaurantAnalytics() {
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    useEffect(() => {
        loadSummary();
    }, []);

    const loadSummary = async () => {
        setLoading(true);
        setMessage("");

        try {
            const { data } = await axiosClient.get("/restaurant/analytics/summary");

            setSummary(data.data || null);
        } catch (error) {
            console.error("Ошибка загрузки аналитики ресторана", error);
            setMessage("Не удалось загрузить аналитику отзывов.");
        } finally {
            setLoading(false);
        }
    };

    const finalScore = summary?.final_score ?? 50;
    const positiveCount = summary?.positive_count ?? 0;
    const neutralCount = summary?.neutral_count ?? 0;
    const negativeCount = summary?.negative_count ?? 0;
    const reviewsCount = summary?.reviews_count ?? 0;
    const calculatedAt = summary?.calculated_at ?? null;

    return (
        <div className="dashboard-container">
            <h1>Аналитика отзывов ресторана</h1>

            {message && <div className="alert">{message}</div>}

            <div className="card">
                <h2>Итоговая оценка</h2>

                {loading ? (
                    <div className="loading">Загрузка аналитики...</div>
                ) : (
                    <>
                        <div className="restaurant-score-block">
                            <div className="restaurant-score-circle">
                                {Number(finalScore).toFixed(2)}
                            </div>

                            <div className="restaurant-score-description">
                                <p>
                                    Итоговая оценка рассчитывается на основе внутренних и внешних
                                    отзывов по критериям, заданным администратором.
                                </p>

                                <p>
                                    Шкала оценки: от <strong>0</strong> до <strong>100</strong>.
                                    Чем выше значение, тем лучше общая оценка ресторана.
                                </p>

                                <p>
                                    Последний пересчёт:{" "}
                                    <strong>{calculatedAt || "ещё не выполнялся"}</strong>
                                </p>
                            </div>
                        </div>

                        <button className="btn btn-secondary" onClick={loadSummary}>
                            Обновить данные
                        </button>
                    </>
                )}
            </div>

            <div className="analytics-summary-grid">
                <div className="analytics-summary-card">
                    <h3>Положительные</h3>
                    <p>{positiveCount}</p>
                </div>

                <div className="analytics-summary-card">
                    <h3>Нейтральные</h3>
                    <p>{neutralCount}</p>
                </div>

                <div className="analytics-summary-card">
                    <h3>Негативные</h3>
                    <p>{negativeCount}</p>
                </div>

                <div className="analytics-summary-card">
                    <h3>Всего отзывов</h3>
                    <p>{reviewsCount}</p>
                </div>
            </div>

            <div className="card">
                <h2>Пояснение</h2>

                <p>
                    Эта страница показывает только краткую аналитику текущего ресторана.
                    Подробные результаты по критериям доступны администратору.
                </p>

                <p>
                    Если оценка не изменилась после новых отзывов, администратор должен
                    запустить пересчёт аналитики.
                </p>
            </div>
        </div>
    );
}

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. Авторизоваться как ресторан.

2. Открыть:
   http://localhost:3000/restaurant/analytics

3. Страница должна выполнить запрос:
   GET /api/restaurant/analytics/summary

4. Backend-цепочка:
   React
   → Laravel Monolith
   → Gateway
   → Analytics Service

5. На странице должны отображаться:
   - итоговая оценка;
   - количество положительных отзывов;
   - количество нейтральных отзывов;
   - количество негативных отзывов;
   - общее количество отзывов.

6. Если аналитика ещё не рассчитана, backend вернёт дефолт:
   final_score = 50
   reviews_count = 0
*/