import { useEffect, useState } from "react";
import axiosClient from "../../axios-client.js";
import "../../styles.css";

export default function ReviewSources() {
    const [restaurants, setRestaurants] = useState([]);
    const [selectedRestaurantId, setSelectedRestaurantId] = useState("");
    const [sources, setSources] = useState([]);
    const [loading, setLoading] = useState(false);
    const [runId, setRunId] = useState("");
    const [runStatus, setRunStatus] = useState(null);
    const [message, setMessage] = useState("");

    const [form, setForm] = useState({
        source_name: "yandex_maps",
        source_url: "",
        parse_limit: 10,
        is_active: true,
    });

    useEffect(() => {
        loadRestaurants();
    }, []);

    useEffect(() => {
        if (selectedRestaurantId) {
            loadSources(selectedRestaurantId);
        } else {
            setSources([]);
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

    const loadSources = async (restaurantId) => {
        setLoading(true);
        setMessage("");

        try {
            const { data } = await axiosClient.get(
                `/admin/gateway/parser/sources/${restaurantId}`
            );

            setSources(data.data || []);
        } catch (error) {
            console.error("Ошибка загрузки источников", error);
            setMessage("Не удалось загрузить источники отзывов.");
        } finally {
            setLoading(false);
        }
    };

    const onSubmit = async (ev) => {
        ev.preventDefault();

        if (!selectedRestaurantId) {
            setMessage("Сначала выберите ресторан.");
            return;
        }

        try {
            await axiosClient.post("/admin/gateway/parser/sources", {
                restaurant_id: Number(selectedRestaurantId),
                source_name: form.source_name,
                source_url: form.source_url,
                parse_limit: Number(form.parse_limit),
                is_active: Boolean(form.is_active),
            });

            setForm({
                source_name: "yandex_maps",
                source_url: "",
                parse_limit: 10,
                is_active: true,
            });

            setMessage("Источник успешно добавлен.");
            loadSources(selectedRestaurantId);
        } catch (error) {
            console.error("Ошибка создания источника", error);
            setMessage("Не удалось добавить источник. Проверьте поля формы.");
        }
    };

    const disableSource = async (sourceId) => {
        if (!window.confirm("Отключить этот источник?")) {
            return;
        }

        try {
            await axiosClient.delete(`/admin/gateway/parser/sources/${sourceId}`);
            setMessage("Источник отключён.");
            loadSources(selectedRestaurantId);
        } catch (error) {
            console.error("Ошибка отключения источника", error);
            setMessage("Не удалось отключить источник.");
        }
    };

    const runParserForRestaurant = async () => {
        if (!selectedRestaurantId) {
            setMessage("Сначала выберите ресторан.");
            return;
        }

        try {
            const { data } = await axiosClient.post(
                `/admin/gateway/parser/run/${selectedRestaurantId}`
            );

            setRunId(data.data?.id || "");
            setRunStatus(data.data || null);
            setMessage(
                "Парсинг поставлен в очередь. Не забудьте выполнить parser queue worker."
            );
        } catch (error) {
            console.error("Ошибка запуска парсинга", error);
            setMessage("Не удалось запустить парсинг.");
        }
    };

    const runParserForAll = async () => {
        try {
            const { data } = await axiosClient.post("/admin/gateway/parser/run");

            setRunId(data.data?.id || "");
            setRunStatus(data.data || null);
            setMessage(
                "Парсинг по всем источникам поставлен в очередь. Не забудьте выполнить parser queue worker."
            );
        } catch (error) {
            console.error("Ошибка запуска парсинга", error);
            setMessage("Не удалось запустить общий парсинг.");
        }
    };

    const checkRunStatus = async () => {
        if (!runId) {
            setMessage("Введите id запуска парсинга.");
            return;
        }

        try {
            const { data } = await axiosClient.get(
                `/admin/gateway/parser/runs/${runId}`
            );

            setRunStatus(data.data || null);
            setMessage("Статус запуска обновлён.");
        } catch (error) {
            console.error("Ошибка получения статуса запуска", error);
            setMessage("Не удалось получить статус запуска.");
        }
    };

    return (
        <div className="dashboard-container">
            <h1>Источники отзывов</h1>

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

                    <button className="btn btn-secondary" onClick={runParserForRestaurant}>
                        Запустить парсинг ресторана
                    </button>

                    <button className="btn btn-primary" onClick={runParserForAll}>
                        Запустить парсинг всех
                    </button>
                </div>
            </div>

            <form className="card" onSubmit={onSubmit}>
                <h2>Добавить источник</h2>

                <div className="filters-container">
                    <select
                        value={form.source_name}
                        onChange={(ev) =>
                            setForm({ ...form, source_name: ev.target.value })
                        }
                    >
                        <option value="yandex_maps">Яндекс Карты</option>
                        <option value="otzovik">Отзовик</option>
                    </select>

                    <input
                        type="text"
                        placeholder="Ссылка на источник"
                        value={form.source_url}
                        onChange={(ev) =>
                            setForm({ ...form, source_url: ev.target.value })
                        }
                    />

                    <input
                        type="number"
                        min="1"
                        max="100"
                        value={form.parse_limit}
                        onChange={(ev) =>
                            setForm({ ...form, parse_limit: ev.target.value })
                        }
                    />

                    <button className="btn btn-primary" type="submit">
                        Добавить
                    </button>
                </div>
            </form>

            <div className="dishes-table">
                <h2>Источники выбранного ресторана</h2>

                {loading ? (
                    <div className="loading">Загрузка...</div>
                ) : (
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Источник</th>
                                <th>URL</th>
                                <th>Лимит</th>
                                <th>Активен</th>
                                <th>Последний парсинг</th>
                                <th>Действия</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sources.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="no-results">
                                        Источники не найдены
                                    </td>
                                </tr>
                            ) : (
                                sources.map((source) => (
                                    <tr key={source.id}>
                                        <td>{source.id}</td>
                                        <td>{source.source_name}</td>
                                        <td className="truncate-text">{source.source_url}</td>
                                        <td>{source.parse_limit}</td>
                                        <td>{source.is_active ? "Да" : "Нет"}</td>
                                        <td>{source.last_parsed_at || "—"}</td>
                                        <td>
                                            <button
                                                className="btn btn-danger"
                                                onClick={() => disableSource(source.id)}
                                            >
                                                Отключить
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                )}
            </div>

            <div className="card">
                <h2>Статус запуска парсинга</h2>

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
                        <p><strong>Обработано источников:</strong> {runStatus.sources_processed}</p>
                        <p><strong>Найдено отзывов:</strong> {runStatus.reviews_found}</p>
                        <p><strong>Сохранено отзывов:</strong> {runStatus.reviews_saved}</p>
                        <p><strong>Ошибка:</strong> {runStatus.error_message || "—"}</p>
                    </div>
                )}

                <p className="microservice-hint">
                    После запуска парсинга выполни в PowerShell:
                    <br />
                    <code>docker compose exec parser-service php artisan queue:work --once</code>
                </p>
            </div>
        </div>
    );
}

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. Открыть:
   http://localhost:3000/admin/review-sources

2. Выбрать ресторан.

3. Добавить источник:
   source_name = yandex_maps
   source_url = https://yandex.ru/maps/example-restaurant
   parse_limit = 5

4. Нажать "Запустить парсинг ресторана".

5. Выполнить в PowerShell из корня проекта:
   docker compose exec parser-service php artisan queue:work --once

6. Вернуться на страницу и проверить статус запуска.

7. Эта страница обращается не напрямую к Parser Service,
   а через монолит:
   /api/admin/gateway/parser/*
*/