import { Link, Outlet, useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import axiosClient from "../../axios-client.js";
import { useStateContext } from "../../context/ContextProvider.jsx";
import '../../styles.css';
function DishesForm() {
  const navigate = useNavigate();
  let { id } = useParams();
  let clientsData;
  const [newDishesIngredients, setNewAllergensUsers] = useState({ id_ingredients: '' });
  const [ingredients, setIngredients] = useState([]);
  const [dishes_ingredients, setDishesIngredients] = useState([]);
  const [dishes, setDishes] = useState({
    id: null,
    name: '',
    type: '',
    description: '',
    price: '',
    stop_list: '',
    image: null,
    id_restaurant: ''
  })
  const [image, setImage] = useState(null);
  const [errors, setErrors] = useState(null)
  const [loading, setLoading] = useState(false)
  const [restaurants, setRestaurant] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { setNotification } = useStateContext()

  useEffect(() => {
    getDishesIngredients();
    getIngredients();
    getRestaurants();
    if (id) {
      setLoading(true)
      axiosClient.get(`/dishes/${id}`)
        .then(({ data }) => {
          setLoading(false)
          setDishes(data)
        })
        .catch(() => {
          setLoading(false)
        })
    }
  }, [id])


  const getRestaurants = () => {
    setLoading(true)
    axiosClient.get('/restaurant')
      .then(({ data }) => {
        setLoading(false)
        setRestaurant(data.data)
      })
      .catch(() => {
        setLoading(false)
      })
  }
  const getIngredients = () => {
    axiosClient.get('/ingredients')
      .then(({ data }) => {
        setLoading(false)
        setIngredients(data.data)
      })
      .catch(() => {
        setLoading(false)
      })
  }

  const getDishesIngredients = () => {
    axiosClient.get('/dishes_ingredients')
      .then(({ data }) => {
        setLoading(false)
        setDishesIngredients(data.data)
      })
      .catch(() => {
        setLoading(false)
      })
  }

  const onSubmit = ev => {
    ev.preventDefault()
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
    if (dishes.id) {
      setIsSubmitting(false);
      formData.append('_method', 'PUT');
      axiosClient.post(`/dishes/${dishes.id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
        .then((data) => {
          setNotification('Блюдо был успешно обновлена')
          if (clientsData.length) {
            if (newDishesIngredients.id_ingredients) {
              const formData1 = new FormData();
              formData1.append('id_ingredients', newDishesIngredients.id_ingredients);
              formData1.append('id_dishes', dishes.id);
              object = {};
              formData1.forEach(function (value, key) {
                object[key] = value;
              });
              let json1 = JSON.stringify(object);
              axiosClient.put(`/dishes_ingredients/${clientsData[0].ID}`, json1, {
                headers: {
                  'Content-Type': 'multipart/form-data'
                }
              })
                .then(() => {
                  navigate('/admin/dishes')
                })
                .catch(err => {
                  const response = err.response;
                  if (response && response.status === 422) {
                    setErrors(response.data.errors)
                  }
                })
            }
            navigate('/admin/dishes')
          } else if (newDishesIngredients.id_ingredients) {
            const formData1 = new FormData();
            formData1.append('id_ingredients', newDishesIngredients.id_ingredients.id_ingredients);
            formData1.append('id_dishes', dishes.id);
            object = {};
            formData1.forEach(function (value, key) {
              object[key] = value;
            });
            let json1 = JSON.stringify(object);
            axiosClient.post(`/dishes_ingredients`, json1, {
              headers: {
                'Content-Type': 'application/json'
              }
            })
              .then(() => {
                navigate('/admin/dishes')
              })
              .catch(err => {
                const response = err.response;
                if (response && response.status === 422) {
                  setErrors(response.data.errors)
                }
              })
          } else {
          }
        })
        .catch(err => {
          const response = err.response;
          if (response && response.status === 422) {
            setErrors(response.data.errors)
          }
        })

    } else {
      axiosClient.post('/dishes', formData)
        .then((data) => {
          setNotification('Блюдо было успешно добавлено')
          navigate(`dishes/ingredients/new/${data.data.id}`)

        })
        .catch(err => {
          setIsSubmitting(false);
          const response = err.response;
          if (response && response.status === 422) {
            setErrors(response.data.errors)
          }
        })
    }
  }

  const onDeleteClick = dish_ing => {
    if (!window.confirm("Вы уверены, что хотите удалить этот ингредиент?")) {
      return
    }
    console.log(dish_ing);
    axiosClient.delete(`/ingredients/${(dish_ing)}`)
      .then(() => {
        setNotification('Ингредиент был успешно удален')
      })
  }

  const getNameIngredienByIds = (ingredienId) => {
    if (!ingredienId) return '';
    const idArray = ingredienId.split(', ').map(Number);
    return ingredients.filter(a => idArray.includes(a.id)).map(a => a.name).join(', ');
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
              <input
                type="file"
                onChange={e => setImage(e.target.files[0])}
                className="input"
              />
            </div>

            <div className="form-group">
              <select
                value={dishes.id_restaurant}
                onChange={ev => setDishes({ ...dishes, id_restaurant: ev.target.value })}
                className="input"
              >
                <option value="">Выберите ресторан</option>
                {restaurants.map(r => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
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
                  <th>ID Связи</th>
                  <th>ID Ингредиента</th>
                  <th>Название</th>
                  <th>Действия</th>
                </tr>
              </thead>
              <tbody>
                {dishes_ingredients
                  .filter(di => di.id_dishes === dishes.id)
                  .map(u => (
                    <tr key={u.id}>
                      <td>{u.id}</td>
                      <td>{u.id_ingredients}</td>
                      <td>{getNameIngredienByIds(String(u.id_ingredients))}</td>
                      <td className="actions">
                        <Link
                          to={`dishes/ingredients/${u.id_ingredients}`}
                          className="btn btn-secondary"
                        >
                          Изменить
                        </Link>
                        <button
                          onClick={ev => onDeleteClick(u.id_ingredients)}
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
  )

}

export default DishesForm