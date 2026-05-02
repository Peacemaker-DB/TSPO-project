import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axiosClient from "../../axios-client.js";
import "../../styles.css";

export default function ClientRestaurantReviews() {
    const { restaurantId } = useParams();

    const [restaurant, setRestaurant] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [text, setText] = useState("");
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");

    useEffect(() => {
        loadReviews();
    }, [restaurantId]);

    const loadReviews = async () => {
        setLoading(true);
        setMessage("");

        try {
            const { data } = await axiosClient.get(
                `/user/restaurants/${restaurantId}/reviews`
            );

            setRestaurant(data.restaurant || null);
            setReviews(data.data || []);
        } catch (error) {
            console.error("Ошибка загрузки отзывов ресторана", error);
            setMessage("Не удалось загрузить отзывы ресторана.");
        } finally {
            setLoading(false);
        }
    };

    const submitReview = async (ev) => {
        ev.preventDefault();

        const normalizedText = text.trim();

        if (normalizedText.length < 3) {
            setMessage("Отзыв должен содержать минимум 3 символа.");
            return;
        }

        setSaving(true);
        setMessage("");

        try {
            await axiosClient.post("/user/reviews", {
                restaurant_id: Number(restaurantId),
                text: normalizedText,
            });

            setText("");
            setMessage("Отзыв успешно добавлен.");

            await loadReviews();
        } catch (error) {
            console.error("Ошибка создания отзыва", error);
            setMessage("Не удалось добавить отзыв. Проверьте текст отзыва.");
        } finally {
            setSaving(false);
        }
    };

    const formatDate = (value) => {
        if (!value) {
            return "—";
        }

        try {
            return new Date(value).toLocaleString("ru-RU");
        } catch {
            return value;
        }
    };

    return (
        <div className="dashboard-container">
            <div className="table-header">
                <h1>Отзывы ресторана</h1>

                <Link to="/client/dashboard" className="btn btn-secondary">
                    Назад к ресторанам
                </Link>
            </div>

            {message && <div className="alert">{message}</div>}

            <div className="card">
                <h2>{restaurant?.name || `Ресторан #${restaurantId}`}</h2>

                <p>
                    Здесь отображаются внутренние отзывы, оставленные пользователями
                    внутри системы. Эти отзывы затем используются аналитическим модулем
                    при пересчёте оценки ресторана.
                </p>
            </div>

            <form className="card" onSubmit={submitReview}>
                <h2>Написать отзыв</h2>

                <div className="form-group">
                    <textarea
                        className="input client-review-textarea"
                        placeholder="Напишите отзыв о ресторане..."
                        value={text}
                        onChange={(ev) => setText(ev.target.value)}
                    />
                </div>

                <button className="btn btn-primary" type="submit" disabled={saving}>
                    {saving ? "Сохранение..." : "Отправить отзыв"}
                </button>
            </form>

            <div className="dishes-table">
                <h2>Внутренние отзывы</h2>

                {loading ? (
                    <div className="loading">Загрузка отзывов...</div>
                ) : (
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Текст отзыва</th>
                                <th>Дата создания</th>
                            </tr>
                        </thead>

                        <tbody>
                            {reviews.length === 0 ? (
                                <tr>
                                    <td colSpan="3" className="no-results">
                                        Внутренних отзывов пока нет
                                    </td>
                                </tr>
                            ) : (
                                reviews.map((review) => (
                                    <tr key={review.id}>
                                        <td>{review.id}</td>
                                        <td className="client-review-text">{review.text}</td>
                                        <td>{formatDate(review.created_at)}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. Авторизоваться как клиент.

2. Открыть:
   http://localhost:3000/client/dashboard

3. У нужного ресторана нажать:
   Отзывы

4. Откроется:
   /client/restaurants/{id}/reviews

5. На странице должны отображаться внутренние отзывы ресторана.

6. Написать отзыв и нажать:
   Отправить отзыв

7. Frontend отправляет запрос:
   POST /api/user/reviews

   Body:
   {
     "restaurant_id": id,
     "text": "..."
   }

8. После отправки страница повторно загружает:
   GET /api/user/restaurants/{id}/reviews

9. Важно:
   это именно внутренние отзывы из монолита.
   Внешние отзывы из Яндекс.Карт/Отзовика здесь не показываются.
*/