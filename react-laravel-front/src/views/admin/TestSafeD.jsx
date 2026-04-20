import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import axiosClient from "../../axios-client.js";
import '../../styles.css';

export default function TestSafeD() {
  let { id } = useParams();
  const [safe_dishes, setSafeDishes] = useState([]);
  const [ingredients, setIngredients] = useState([]);
  const [dishes_ingredients, setDishesIngredients] = useState([]);
  const [restaurants, setRestaurans] = useState([]);
  const [errors, setErrors] = useState(null);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    restaurantId: '',
    dishName: ''
  });

  useEffect(() => {
    if (id) {
      setLoading(true);
      axiosClient.get(`/user/safe_dishes/${id}`)
        .then(({ data }) => {
          setSafeDishes(data);
          getIngredients();
          getDishesIngredients();
          return getRestaurants();
        })
        .catch((err) => {
          setLoading(false);
          setErrors(err.response?.data?.errors || { message: 'Ошибка загрузки' });
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, [id]);

  const getRestaurants = () => {
    return axiosClient.get('/restaurant')
      .then(({ data }) => {
        setRestaurans(data.data);
      });
  };

  const getIngredients = () => {
    axiosClient.get('/ingredients')
      .then(({ data }) => {
        setIngredients(data.data);
      })
      .catch((error) => {
        console.error('Error fetching ingredients:', error);
      });
  };

  const getDishesIngredients = () => {
    axiosClient.get('/dishes_ingredients')
      .then(({ data }) => {
        setDishesIngredients(data.data);
      })
      .catch((error) => {
        console.error('Error fetching dishes ingredients:', error);
      });
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const getIngredientIdsByDish = (dishId) => {
    return dishes_ingredients
      .filter(di => di.id_dishes === dishId)
      .map(di => di.id_ingredients)
      .join(', ');
  };

  const getNameIngredienByIds = (ingredienId) => {
    if (!ingredienId) return '';
    const idArray = ingredienId.split(', ').map(Number);
    return ingredients
      .filter(a => idArray.includes(a.id))
      .map(a => a.name)
      .join(', ');
  };

  const filteredDishes = safe_dishes.filter(dish => {

    if (filters.dishName) {
      const searchTerm = filters.dishName.toLowerCase().trim();
      const dishName = dish.name.toLowerCase();
      if (!dishName.includes(searchTerm)) {
        return false;
      }
    }

    if (filters.dishType) {
      const searchType = filters.dishType.toLowerCase().trim();
      const dishType = dish.type.toLowerCase();
      if (!dishType.includes(searchType)) {
        return false;
      }
    }

    return true;
  });

  return (
    <div className="dishes-table">
      <div className="filters-container">
        <input
          type="text"
          name="dishName"
          placeholder="Поиск по названию"
          value={filters.dishName}
          onChange={handleFilterChange}
          className="input"
        />

        <input
          type="text"
          name="dishType"
          placeholder="Фильтр по типу"
          value={filters.dishType}
          onChange={handleFilterChange}
          className="input"
        />
      </div>

      {loading && <div className="loading">Загрузка...</div>}

      {errors && (
        <div className="alert">
          {Object.keys(errors).map(key => (
            <p key={key}>{errors[key][0]}</p>
          ))}
        </div>
      )}

      {!loading && (
        <>
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Название</th>
                <th>Тип</th>
                <th>Описание</th>
                <th>Цена</th>
                <th>Наличие</th>
                <th>Изображение</th>
                <th>Ингредиенты</th>
              </tr>
            </thead>
            <tbody>
              {filteredDishes.map(sd => {
                const restaurant = restaurants.find((r) => r.id === sd.id_restaurant);
                return (
                  <tr key={sd.id}>
                    <td>{sd.id}</td>
                    <td>{sd.name}</td>
                    <td>{sd.type}</td>
                    <td>{sd.description}</td>
                    <td className="price-cell">
                      {new Intl.NumberFormat('ru-RU').format(sd.price)}
                    </td>
                    <td>
                      <span style={{
                        color: sd.stop_list ? '#ff4444' : '#00c851',
                        fontWeight: 500
                      }}>
                        {sd.stop_list ? "Нет в наличии" : "Доступно"}
                      </span>
                    </td>
                    <td>
                      <div className="image-container">
                        {sd.image ? (
                          <img
                            src={`${process.env.REACT_APP_API_URL}/${sd.image}`}
                            alt={sd.name}
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.style.display = 'none';
                            }}
                          />
                        ) : (
                          <div className="image-placeholder">
                            Изображение отсутствует
                          </div>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="ingredients-list">
                        {getNameIngredienByIds(getIngredientIdsByDish(sd.id))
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

          {filteredDishes.length === 0 && (
            <div className="no-results">Нет результатов по выбранным фильтрам</div>
          )}
        </>
      )}
    </div>
  );
};