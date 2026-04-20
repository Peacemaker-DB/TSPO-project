import { Link, Outlet, useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import axiosClient from "../../axios-client.js";
import { useStateContext } from "../../context/ContextProvider.jsx";
import '../../styles.css';
import { jwtDecode } from "jwt-decode";

function DishesFormRestaurant() {
  const navigate = useNavigate();
  let { id } = useParams();
  const [newDishesIngredients, setNewAllergensUsers] = useState({ id_ingredients: '' });
  const [ingredients, setIngredients] = useState([]);
  const [dishes_ingredients, setDishesIngredients] = useState([]);
  const [userData, setUserData] = useState(null);
  const [dishes, setDishes] = useState({
    id: null,
    name: '',
    type: '',
    description: '',
    price: '',
    stop_list: '',
    image: null,
    id_restaurant: ''
  });
  const [image, setImage] = useState(null);
  const [errors, setErrors] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { setNotification } = useStateContext();

  useEffect(() => {
    const token = localStorage.getItem('ACCESS_TOKEN');
    if (!token) {
      console.error('Токен не найден');
      return;
    }

    try {
      const decodedToken = jwtDecode(token);
      setUserData(decodedToken.sub);
    } catch (e) {
      console.error('Ошибка декодирования токена:', e);
    }
  }, []);

  useEffect(() => {
    if (userData) {
      getRestaurants();
      getDishesIngredients();
      getIngredients();
    }
  }, [userData]);

  useEffect(() => {
    if (id) {
      setLoading(true);
      axiosClient.get(`/restaurant/dishes/${id}`)
        .then(({ data }) => {
          setDishes(data);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }
  }, [id]);

  const getIngredients = () => {
    axiosClient.get('/restaurant/ingredients')
      .then(({ data }) => setIngredients(data.data))
      .catch(() => setLoading(false));
  };

  const getDishesIngredients = () => {
    axiosClient.get('/restaurant/dishes_ingredients')
      .then(({ data }) => setDishesIngredients(data.data))
      .catch(() => setLoading(false));
  };

  const getRestaurants = () => {
    setLoading(true);

    axiosClient.get(`/restaurant/restaurant/${String(userData)}`)
      .then(({ }) => {
        setDishes(prev => ({ ...prev, id_restaurant: userData }));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  const onSubmit = async (ev) => {
    ev.preventDefault();
    setIsSubmitting(true);
    const formData = new FormData();
    formData.append('name', dishes.name);
    formData.append('type', dishes.type);
    formData.append('description', dishes.description);
    formData.append('price', Number(dishes.price));
    formData.append('stop_list', Number(dishes.stop_list));
    formData.append('id_restaurant', Number(dishes.id_restaurant));
    if (image) {
      formData.append('image', image, image.name);
    }
    let object = {};
    formData.forEach(function (value, key) {
      object[key] = value;
    });
    let json = JSON.stringify(object);
    console.log(json)
    try {
      if (dishes.id) {
        formData.append('_method', 'PUT');
        axiosClient.post(`/restaurant/dishes/${dishes.id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      }).then((data) => {
          setIsSubmitting(false);
          setNotification('Блюдо был успешно обновлена')});
      } else {
        axiosClient.post('/restaurant/dishes', formData)
          .then((data) => {
            setDishes(data);
            setNotification('Блюдо успешно создано');
            navigate(`dishes/ingredients/new/${data.data.id}`);
          }).catch(err => {
            setIsSubmitting(false);
            const response = err.response;
            if (response && response.status === 422) {
              setErrors(response.data.errors)
            }
          })

      }

      if (newDishesIngredients.id_ingredients) {
        await handleIngredientsUpdate();
      }

    } catch (err) {
      setIsSubmitting(false);
      const response = err.response;
      if (response?.status === 422) {
        setErrors(response.data.errors);
      }
    }
  };

  const handleIngredientsUpdate = async () => {
    const ingredientsData = {
      id_ingredients: newDishesIngredients.id_ingredients,
      id_dishes: dishes.id
    };

    const existing = dishes_ingredients.find(
      di => di.id_dishes === dishes.id && di.id_ingredients === ingredientsData.id_ingredients
    );

    if (!existing) {
      await axiosClient.post('/restaurant/dishes_ingredients', ingredientsData);
      setNotification('Ингредиент добавлен');
    }
  };

  const onDeleteClick = async (dishIngId) => {
    if (!window.confirm("Удалить связь с ингредиентом?")) return;
    console.log(dishIngId)
    await axiosClient.delete(`/restaurant/dishes_ingredients/${String(dishIngId.id)}`);
    await axiosClient.delete(`/restaurant/ingredients/${String(dishIngId.id_ingredients)}`);
    setDishesIngredients(prev => prev.filter(di => di.id !== dishIngId));
    setNotification('Связь удалена');
  };

  const getNameIngredientById = (id) => {
    return ingredients.find(i => i.id === id)?.name || 'Неизвестный ингредиент';
  };

  return (
    <>
      {dishes.id && <h1>Обновить Блюдо: {dishes.name}</h1>}
      {!dishes.id && <h1>Новое Блюдо</h1>}

      <div className="card animated fadeInDown">
        {loading && <div className="loading">Загрузка...</div>}

        {errors && (
          <div className="alert">
            {Object.keys(errors).map(key => (
              <p key={key}>{errors[key][0]}</p>
            ))}
          </div>
        )}

        {!loading && (
          <form onSubmit={onSubmit} className="auth-form">
            <div className="form-group">
              <input
                value={dishes.name}
                onChange={ev => setDishes({ ...dishes, name: ev.target.value })}
                placeholder="Название"
                className="input"
              />
            </div>

            <div className="form-group">
              <select
                value={dishes.type}
                onChange={ev => setDishes({ ...dishes, type: ev.target.value })}
                className="input"
              >
                <option value="">Выберите тип</option>
                <option value="Основное">Основное</option>
                <option value="Десерт">Десерт</option>
                <option value="Напиток">Напиток</option>
                <option value="Второе">Второе</option>
              </select>
            </div>

            <div className="form-group">
              <input
                type="number"
                value={dishes.price}
                onChange={ev => setDishes({ ...dishes, price: ev.target.value })}
                placeholder="Цена"
                className="input"
              />
            </div>

            <div className="form-group">
              <textarea
                value={dishes.description}
                onChange={ev => setDishes({ ...dishes, description: ev.target.value })}
                placeholder="Описание"
                className="input"
                rows="3"
              />
            </div>

            <div className="form-group">
              <div className="form-group checkbox-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={Boolean(dishes.stop_list)}
                    onChange={ev => setDishes({ ...dishes, stop_list: Number(ev.target.checked) })}
                  />
                  <span className="custom-checkbox"></span>
                  Стоп-лист
                </label>
              </div>
            </div>

            <div className="form-group">
              <input type="file" onChange={e => setImage(e.target.files[0])} />
            </div>

            <button
              className="btn btn-primary"
              style={{ width: '100%' }}
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Сохраняем...' : 'Сохранить'}
            </button>
          </form>
        )}
        <main>
          <Outlet />
        </main>
        {dishes.id && (
          <div className="dishes-table" style={{ marginTop: '2rem' }}>
            <div className="table-header">
              <h3>Связанные ингредиенты</h3>
              <Link
                to={`dishes/ingredients/new/${dishes.id}`}
                className="btn btn-secondary"
              >
                Добавить ингредиент
              </Link>
            </div>
            <table>
              <thead>
                <tr>
                  <th>Название</th>
                  <th>Действия</th>
                </tr>
              </thead>
              <tbody>
                {dishes_ingredients
                  .filter(di => di.id_dishes === dishes.id)
                  .map(u => (
                    <tr key={u.id}>
                      <td>{getNameIngredientById(u.id_ingredients)}</td>
                      <td className="actions">
                        <button
                          onClick={ev => onDeleteClick(u)}
                          className="btn btn-danger"
                        >
                          Удалить
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}

export default DishesFormRestaurant;