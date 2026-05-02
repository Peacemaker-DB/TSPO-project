import { useEffect, useState } from "react";
import axiosClient from "../../axios-client.js";
import "../../styles.css";

export default function RestaurantAnalytics() {
    const [restaurants, setRestaurants] = useState([]);
    const [selectedRestaurantId, setSelectedRestaurantId] = useState("");
    const [details, setDetails] = useState(null);
    const [runId, setRunId] = useState("");
    const [runStatus, setRunStatus] = useState(null);
    const [message, setMessage] = useState("");

    useEffect(() => {
        loadRestaurants();
    }, []);

    useEffect(() => {
        if (selectedRestaurantId) {
            loadDetails(selectedRestaurantId);
        }
    }, [selectedRestaurantId]);

    const loadRestaurants = async () => {
        try {
            const { data } = await axiosClient.get("/restaurant");
            const restaurantList = data.data || [];

            setRestaurants(restaurantList);

            if (restaurantList.length > 0) {
                setSelectedRestaurantId(String(restaurantList[0].id));
            }
        } catch (error) {
            console.error("Ошибка загрузки ресторанов", error);
            setMessage("Не удалось загрузить список ресторанов.");
        }
    };

    const loadDetails = async (restaurantId) => {
        try {
            const { data } = await axiosClient.get(
                `/admin/gateway/restaurants/${restaurantId}/analytics/details`
            );

            setDetails(data);
            setMessage("");
        } catch (error) {
            console.error("Ошибка загрузки аналитики", error);
            setMessage("Не удалось загрузить аналитику ресторана.");
        }
    };

    const recalculateRestaurant = async () => {
        if (!selectedRestaurantId) {
            setMessage("Сначала выберите ресторан.");
            return;
        }

        try {
            const { data } = await axiosClient.post(
                `/admin/gateway/analytics/recalculate/${selectedRestaurantId}`
            );

            setRunId(data.data?.id || "");
            setRunStatus(data.data || null);
            setMessage(
                "Пересчёт поставлен в очередь. Не забудьте выполнить analytics queue worker."
            );
        } catch (error) {
            console.error("Ошибка запуска пересчёта", error);
            setMessage("Не удалось запустить пересчёт аналитики.");
        }
    };

    const recalculateAll = async () => {
        try {
            const { data } = await axiosClient.post(
                "/admin/gateway/analytics/recalculate"
            );

            setRunId(data.data?.id || "");
            setRunStatus(data.data || null);
            setMessage(
                "Пересчёт всех ресторанов поставлен в очередь. Не забудьте выполнить analytics queue worker."
            );
        } catch (error) {
            console.error("Ошибка запуска общего пересчёта", error);
            setMessage("Не удалось запустить общий пересчёт аналитики.");
        }
    };

    const checkRunStatus = async () => {
        if (!runId) {
            setMessage("Введите id запуска аналитики.");
            return;
        }

        try {
            const { data } = await axiosClient.get(
                `/admin/gateway/analytics/runs/${runId}`
            );

            setRunStatus(data.data || null);
            setMessage("Статус запуска обновлён.");

            if (selectedRestaurantId) {
                loadDetails(selectedRestaurantId);
            }
        } catch (error) {
            console.error("Ошибка получения статуса аналитики", error);
            setMessage("Не удалось получить статус запуска аналитики.");
        }
    };

    const summary = details?.summary || null;
    const criteriaSummary = details?.criteria_summary || [];
    const results = details?.results || [];

    return (
        <div className="dashboard-container">
            <h1>Аналитика ресторанов</h1>

            {message && <div className="alert">{message}</div>}

            <div className="card">
                <h2>Выбор ресторана</h2>

                <div className="filters-container">
                    <select
                        value={selectedRestaurantId}
                        onChange={(ev) => setSelectedRestaurantId(ev.target.value)}
                    >
                        {restaurants.map((restaurant) => (
                            <option key={restaurant.id} value={restaurant.id}>
                                {restaurant.name}
                            </option>
                        ))}
                    </select>

                    <button className="btn btn-secondary" onClick={() => loadDetails(selectedRestaurantId)}>
                        Обновить аналитику
                    </button>

                    <button className="btn btn-primary" onClick={recalculateRestaurant}>
                        Пересчитать ресторан
                    </button>

                    <button className="btn btn-primary" onClick={recalculateAll}>
                        Пересчитать все рестораны
                    </button>
                </div>
            </div>

            <div className="analytics-summary-grid">
                <div className="analytics-summary-card">
                    <h3>Итоговая оценка</h3>
                    <p className="analytics-score">
                        {summary ? Number(summary.final_score).toFixed(2) : "50.00"}
                    </p>
                </div>

                <div className="analytics-summary-card">
                    <h3>Положительные</h3>
                    <p>{summary?.positive_count ?? 0}</p>
                </div>

                <div className="analytics-summary-card">
                    <h3>Нейтральные</h3>
                    <p>{summary?.neutral_count ?? 0}</p>
                </div>

                <div className="analytics-summary-card">
                    <h3>Негативные</h3>
                    <p>{summary?.negative_count ?? 0}</p>
                </div>

                <div className="analytics-summary-card">
                    <h3>Всего отзывов</h3>
                    <p>{summary?.reviews_count ?? 0}</p>
                </div>
            </div>

            <div className="card">
                <h2>Статус пересчёта</h2>

                <div className="filters-container">
                    <input
                        type="number"
                        placeholder="ID запуска"
                        value={runId}
                        onChange={(ev) => setRunId(ev.target.value)}
                    />

                    <button className="btn btn-secondary" onClick={checkRunStatus}>
                        Проверить статус
                    </button>
                </div>

                {runStatus && (
                    <div className="microservice-status">
                        <p><strong>ID:</strong> {runStatus.id}</p>
                        <p><strong>Статус:</strong> {runStatus.status}</p>
                        <p><strong>Ресторанов обработано:</strong> {runStatus.restaurants_processed}</p>
                        <p><strong>Отзывов обработано:</strong> {runStatus.reviews_processed}</p>
                        <p><strong>Ошибка:</strong> {runStatus.error_message || "—"}</p>
                    </div>
                )}

                <p className="microservice-hint">
                    После запуска пересчёта выполни в PowerShell:
                    <br />
                    <code>cd .\analytics-service</code>
                    <br />
                    <code>php artisan queue:work --once</code>
                </p>
            </div>

            <div className="dishes-table">
                <h2>Средние оценки по критериям</h2>

                <table>
                    <thead>
                        <tr>
                            <th>ID критерия</th>
                            <th>Критерий</th>
                            <th>Тип</th>
                            <th>Вес</th>
                            <th>Средняя оценка</th>
                            <th>Positive</th>
                            <th>Neutral</th>
                            <th>Negative</th>
                            <th>Кол-во результатов</th>
                        </tr>
                    </thead>
                    <tbody>
                        {criteriaSummary.length === 0 ? (
                            <tr>
                                <td colSpan="9" className="no-results">
                                    Детальная аналитика ещё не рассчитана
                                </td>
                            </tr>
                        ) : (
                            criteriaSummary.map((item) => (
                                <tr key={item.criterion_id}>
                                    <td>{item.criterion_id}</td>
                                    <td>{item.criterion_name}</td>
                                    <td>{item.criterion_type}</td>
                                    <td>{item.criterion_weight}</td>
                                    <td>{item.average_score}</td>
                                    <td>{item.positive_count}</td>
                                    <td>{item.neutral_count}</td>
                                    <td>{item.negative_count}</td>
                                    <td>{item.results_count}</td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <div className="dishes-table">
                <h2>Подробные результаты анализа</h2>

                <table>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Источник отзыва</th>
                            <th>ID отзыва</th>
                            <th>Критерий</th>
                            <th>Оценка</th>
                            <th>Тональность</th>
                        </tr>
                    </thead>
                    <tbody>
                        {results.length === 0 ? (
                            <tr>
                                <td colSpan="6" className="no-results">
                                    Результаты анализа отсутствуют
                                </td>
                            </tr>
                        ) : (
                            results.map((result) => (
                                <tr key={result.id}>
                                    <td>{result.id}</td>
                                    <td>{result.review_source}</td>
                                    <td>{result.review_source_id}</td>
                                    <td>{result.criterion?.name || result.criterion_id}</td>
                                    <td>{result.score}</td>
                                    <td>{result.sentiment}</td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. Открыть:
   http://localhost:3000/admin/restaurant-analytics

2. Выбрать ресторан.

3. Нажать:
   "Пересчитать ресторан"

4. Выполнить локально в PowerShell:
   cd .\analytics-service
   php artisan queue:work --once

5. Вернуться на страницу и нажать:
   "Проверить статус"
   или
   "Обновить аналитику"

6. Должны отображаться:
   - итоговая оценка;
   - positive/neutral/negative;
   - количество отзывов;
   - средние оценки по критериям;
   - подробные результаты анализа.

7. Эта страница обращается через монолит:
   /api/admin/gateway/analytics/*
   /api/admin/gateway/restaurants/{id}/analytics/details
*/