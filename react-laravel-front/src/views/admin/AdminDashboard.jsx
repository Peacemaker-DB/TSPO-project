import { useState, useEffect } from 'react';
import axiosClient from "../../axios-client.js";
import '../../styles.css';

function Dashboard() {
    const [dishes, setDishes] = useState([]);
    const [restaurants, setRestaurants] = useState([]);
    const [ingredients, setIngredients] = useState([]);
    const [dishesIngredients, setDishesIngredients] = useState([]);
    const [filterDishes, setFilterDishes] = useState({
        dishName: '',
        restaurantId: 'all',
        type: ''
    });

    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize] = useState(10);
    const [hasMore, setHasMore] = useState(true);

    useEffect(() => {
        Promise.all([
            axiosClient.get('/restaurant'),
            axiosClient.get('/ingredients'),
            axiosClient.get('/dishes_ingredients')
        ]).then(([res1, res2, res3]) => {
            setRestaurants(res1.data.data);
            setIngredients(res2.data.data);
            setDishesIngredients(res3.data.data);
        });
    }, []);

    useEffect(() => {
        setCurrentPage(1);
        getDishes(filterDishes.restaurantId, 1);
    }, [filterDishes.restaurantId, filterDishes.dishName, filterDishes.type]);

    const getDishes = async (restaurantId = 'all', page = 1) => {
        try {
            const params = {
                page,
                per_page: pageSize,
            };

            if (restaurantId !== 'all') params.restaurant_id = restaurantId;
            if (filterDishes.dishName) params.name = filterDishes.dishName;
            if (filterDishes.type) params.type = filterDishes.type;

            const { data } = await axiosClient.get('/dishes', { params });
            const newDishes = data.data;

            setDishes(prev => (page === 1 ? newDishes : [...prev, ...newDishes]));
            setHasMore(data.meta.current_page < data.meta.last_page);
        } catch (error) {
            console.error("Ошибка при загрузке блюд", error);
        }
    };

    const getIngredientIdsByDish = (dishId) => {
        return dishesIngredients
            .filter(di => di.id_dishes === dishId)
            .map(di => di.id_ingredients)
            .join(', ');
    };

    const getNameIngredientByIds = (ingredientIds) => {
        if (!ingredientIds) return '';
        const idArray = ingredientIds.split(', ').map(Number);
        return ingredients
            .filter(a => idArray.includes(a.id))
            .map(a => `${a.name} - ${a.type}`)
            .join(', ');
    };

    return (
        <div className="dashboard-container">
            <div className="filters-container">
                <input
                    type="text"
                    placeholder="Поиск по названию"
                    onChange={e => setFilterDishes({ ...filterDishes, dishName: e.target.value })}
                />

                <select
                    value={filterDishes.restaurantId}
                    onChange={e => setFilterDishes({ ...filterDishes, restaurantId: e.target.value })}
                >
                    <option value="all">Все рестораны</option>
                    {restaurants.map(r => (
                        <option key={r.id} value={r.id}>{r.name}</option>
                    ))}
                </select>

                <input
                    type="text"
                    placeholder="Фильтр по типу"
                    onChange={e => setFilterDishes({ ...filterDishes, type: e.target.value })}
                />
            </div>

            <div className="dishes-table">
                <table>
                    <thead>
                        <tr>
                            <th>Название</th>
                            <th>Тип</th>
                            <th>Описание</th>
                            <th>Цена</th>
                            <th>Наличие</th>
                            <th>Изображение</th>
                            <th>Ресторан</th>
                            <th>Ингредиенты</th>
                        </tr>
                    </thead>
                    <tbody>
                        {dishes.map(dish => {
                            const restaurant = restaurants.find(r => r.id === dish.id_restaurant);
                            return (
                                <tr key={dish.id}>
                                    <td>{dish.name}</td>
                                    <td>{dish.type}</td>
                                    <td>{dish.description}</td>
                                    <td className="price-cell">
                                        {new Intl.NumberFormat('ru-RU').format(dish.price)}
                                    </td>
                                    <td>
                                        <span style={{
                                            color: dish.stop_list ? '#ff4444' : '#00c851',
                                            fontWeight: 500
                                        }}>
                                            {dish.stop_list ? "Нет в наличии" : "Доступно"}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="image-container">
                                            {dish.image ? (
                                                <img
                                                    src={`${process.env.REACT_APP_API_URL}/${dish.image}`}
                                                    alt={dish.name}
                                                    onError={(e) => {
                                                        e.target.onerror = null;
                                                        e.target.style.display = 'none';
                                                    }}
                                                />
                                            ) : (
                                                <div className="image-placeholder">Изображение отсутствует</div>
                                            )}
                                        </div>
                                    </td>
                                    <td>{restaurant?.name || "—"}</td>
                                    <td>
                                        <div className="ingredients-list">
                                            {getNameIngredientByIds(getIngredientIdsByDish(dish.id))
                                                .split(', ')
                                                .map((ingredient, index) => (
                                                    <span key={index}>{ingredient}</span>
                                                ))}
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {hasMore && (
                <div style={{ textAlign: 'center', marginTop: '1rem' }}>
                    <button
                        onClick={() => {
                            const nextPage = currentPage + 1;
                            getDishes(filterDishes.restaurantId, nextPage);
                            setCurrentPage(nextPage);
                        }}
                        className="load-more-button"
                    >
                        Показать ещё
                    </button>
                </div>
            )}
        </div>
    );
}

export default Dashboard;
