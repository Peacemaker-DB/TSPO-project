import { useState, useEffect } from 'react';
import { Link, Outlet } from "react-router-dom";
import axiosClient from "../../axios-client.js";
import '../../styles.css';

function Dashboard() {
  const [restaurants, setRestaurants] = useState([]);
  const [analyticsByRestaurant, setAnalyticsByRestaurant] = useState({});
  const [loading, setLoading] = useState(false);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    getRestaurants();
  }, []);

  const getRestaurants = () => {
    setLoading(true);
    setMessage("");

    axiosClient.get('user/restaurant')
      .then(({ data }) => {
        const restaurantList = data.data || [];

        setRestaurants(restaurantList);
        setLoading(false);

        if (restaurantList.length > 0) {
          loadAnalyticsForRestaurants(restaurantList);
        }
      })
      .catch((error) => {
        console.error("Ошибка загрузки ресторанов", error);
        setLoading(false);
        setMessage("Не удалось загрузить список ресторанов.");
      });
  };

  const loadAnalyticsForRestaurants = async (restaurantList) => {
    setAnalyticsLoading(true);

    const summaries = {};

    await Promise.all(
      restaurantList.map(async (restaurant) => {
        try {
          const { data } = await axiosClient.get(
            `/user/restaurants/${restaurant.id}/analytics/summary`
          );

          summaries[restaurant.id] = data.data || {
            restaurant_id: restaurant.id,
            final_score: 50,
            positive_count: 0,
            neutral_count: 0,
            negative_count: 0,
            reviews_count: 0,
            calculated_at: null,
          };
        } catch (error) {
          console.error(`Ошибка загрузки аналитики ресторана ${restaurant.id}`, error);

          summaries[restaurant.id] = {
            restaurant_id: restaurant.id,
            final_score: 50,
            positive_count: 0,
            neutral_count: 0,
            negative_count: 0,
            reviews_count: 0,
            calculated_at: null,
          };
        }
      })
    );

    setAnalyticsByRestaurant(summaries);
    setAnalyticsLoading(false);
  };

  const refreshAnalytics = () => {
    if (restaurants.length > 0) {
      loadAnalyticsForRestaurants(restaurants);
    }
  };

  const getScoreClassName = (score) => {
    const numericScore = Number(score);

    if (numericScore >= 70) {
      return "client-rating-badge client-rating-positive";
    }

    if (numericScore < 40) {
      return "client-rating-badge client-rating-negative";
    }

    return "client-rating-badge client-rating-neutral";
  };

  return (
    <div className="dashboard-container">
      <div className="table-header">
        <h1>Рестораны</h1>

        <button className="btn btn-secondary" onClick={refreshAnalytics}>
          Обновить рейтинги
        </button>
      </div>

      {message && <div className="alert">{message}</div>}

      <div className="card">
        <h2>Подбор ресторана</h2>

        <p>
          Итоговая оценка рассчитывается на основе внутренних и внешних отзывов.
          Шкала оценки: от <strong>0</strong> до <strong>100</strong>.
        </p>

        <p>
          Чем выше оценка, тем лучше ресторан оценён по критериям администратора.
        </p>
      </div>

      <div>
        <main>
          <Outlet />
        </main>

        <div className="dishes-table">
          <table>
            <thead>
              <tr>
                <th>Имя</th>
                <th>Телефон</th>
                <th>Email</th>
                <th>Юр. инф</th>
                <th>Оценка</th>
                <th>Отзывы</th>
                <th>Тональность</th>
                <th>Последний расчёт</th>
                <th>Действия</th>
              </tr>
            </thead>

            {loading && (
              <tbody>
                <tr>
                  <td colSpan="9" className="text-center">
                    Загрузка...
                  </td>
                </tr>
              </tbody>
            )}

            {!loading && (
              <tbody>
                {restaurants.length === 0 ? (
                  <tr>
                    <td colSpan="9" className="no-results">
                      Рестораны не найдены
                    </td>
                  </tr>
                ) : (
                  restaurants.map((restaurant) => {
                    const analytics = analyticsByRestaurant[restaurant.id];
                    const finalScore = analytics?.final_score ?? 50;

                    return (
                      <tr key={restaurant.id}>
                        <td>{restaurant.name}</td>
                        <td>{restaurant.phone_number}</td>
                        <td>{restaurant.email}</td>
                        <td>{restaurant.about}</td>

                        <td>
                          {analyticsLoading && !analytics ? (
                            "Загрузка..."
                          ) : (
                            <span className={getScoreClassName(finalScore)}>
                              {Number(finalScore).toFixed(2)}
                            </span>
                          )}
                        </td>

                        <td>
                          {analytics ? analytics.reviews_count : 0}
                        </td>

                        <td>
                          <div className="client-sentiment-list">
                            <span className="client-sentiment-positive">
                              + {analytics?.positive_count ?? 0}
                            </span>

                            <span className="client-sentiment-neutral">
                              = {analytics?.neutral_count ?? 0}
                            </span>

                            <span className="client-sentiment-negative">
                              - {analytics?.negative_count ?? 0}
                            </span>
                          </div>
                        </td>

                        <td>
                          {analytics?.calculated_at || "—"}
                        </td>

                        <td className="actions">
                          <Link
                            to={'SafeD/' + restaurant.id}
                            className="btn btn-secondary"
                          >
                            Безопасное меню этого ресторана
                          </Link>
                          <Link
                            to={`/client/restaurants/${restaurant.id}/reviews`}
                            className="btn btn-primary"
                          >
                            Отзывы
                          </Link>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            )}
          </table>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. Авторизоваться как клиент.

2. Открыть:
   http://localhost:3000/client/dashboard

3. В таблице ресторанов должны появиться новые колонки:
   - Оценка
   - Отзывы
   - Тональность
   - Последний расчёт

4. Для каждого ресторана frontend делает запрос:
   GET /api/user/restaurants/{restaurantId}/analytics/summary

5. Backend-цепочка:
   React
   → Laravel Monolith
   → Gateway
   → Analytics Service

6. Если аналитика ещё не рассчитана, отображается:
   Оценка = 50.00
   Отзывы = 0

7. Кнопка "Обновить рейтинги" повторно загружает summary по ресторанам.

8. Важно:
   class заменён на className.
*/