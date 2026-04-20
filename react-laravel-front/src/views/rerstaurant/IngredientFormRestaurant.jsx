import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { useStateContext } from "../../context/ContextProvider.jsx";
import axiosClient from "../../axios-client.js";
import '../../styles.css';
function IngredientFormRestaurant() {
  const navigate = useNavigate();
  let { idIng, dishesID } = useParams();
  const [ingredients_allergens, setAllergensUsers] = useState([]);
  const [ingredients, setIngredients] = useState({
    id: null,
    name: '',
    type: '',
  })
  const [allergens, setAllergens] = useState([]);
  const [loading, setLoading] = useState(false)
  const [selectedAllergens, setSelectedAllergens] = useState([]);
  const { setNotification } = useStateContext()

  useEffect(() => {
    getAllergen();
    getIngredientsAllergen();
    if (idIng) {
      setLoading(true)
      axiosClient.get(`/restaurant/ingredients/${idIng}`)
        .then(({ data }) => {
          setLoading(false)
          setIngredients(data)
          const ingredientsAllergens = ingredients_allergens.filter(ia => ia.id_ingredients === ingredients.id).map(au => au.id_allergen);
          setSelectedAllergens(ingredientsAllergens);
        })
        .catch(() => {
          setLoading(false)
        })
    }
  }, [idIng])

  const getAllergen = () => {
    axiosClient.get('/restaurant/allergens')
      .then(({ data }) => {
        setLoading(false)
        setAllergens(data.data)
      })
      .catch(() => {
        setLoading(false)
      })
  }

  const getIngredientsAllergen = () => {
    axiosClient.get('/restaurant/ingredients_allergens')
      .then(({ data }) => {
        setLoading(false)
        setAllergensUsers(data.data)
      })
      .catch(() => {
        setLoading(false)
      })
  }

  const onSubmit = ev => {
    ev.preventDefault()
    const formData = new FormData();
    formData.append('name', ingredients.name);
    formData.append('type', ingredients.type);
    let object = {};
    formData.forEach(function (value, key) {
      object[key] = value;
    });
    let json = JSON.stringify(object);
    if (ingredients.id) {
      axiosClient.put(`/restaurant/ingredients/${ingredients.id}`, json, {
        headers: {
          'Content-Type': 'application/json'
        }
      })
        .then(async () => {
          setNotification('Ингредиент был успешно обновлен')
          const ingredientsAllergens = ingredients_allergens.filter(ia => ia.id_ingredients === ingredients.id);
          await Promise.all(ingredientsAllergens.map(ia => axiosClient.delete(`/restaurant/ingredients_allergens/${ia.id}`)));
          await Promise.all(selectedAllergens.map(allergenId => axiosClient.post('/restaurant/ingredients_allergens', {
            id_ingredients: ingredients.id,
            id_allergen: allergenId
          })
          ));
          navigate(`/restaurant/dishes/${dishesID}`)
        })
        .catch(err => {
          const response = err.response;
          if (response && response.status === 422) {
          }
        })

    } else {
      axiosClient.post('/restaurant/ingredients', formData)
        .then(async (response) => {
          const createdId = response.data.data.id;
          await Promise.all(selectedAllergens.map(allergenId => axiosClient.post('/restaurant/ingredients_allergens', {
            id_ingredients: createdId,
            id_allergen: allergenId
          })
          ));
          setNotification('Аллерген был успешно добавлен')
          if (dishesID) {
            const formData1 = new FormData();
            formData1.append('id_dishes', dishesID);
            formData1.append('id_ingredients', createdId);
            object = {};
            formData1.forEach(function (value, key) {
              object[key] = value;
            });
            axiosClient.post('/restaurant/dishes_ingredients', formData1)
              .then(async () => {
                setNotification('Ингредиент был успешно обновлен')
              })
              .catch(err => {
                const response = err.response;
                if (response && response.status === 422) {
                }
              })
          }
        })
        .catch(err => {
          const response = err.response;
          if (response && response.status === 422) {
          }
        })
    }
  }
  return (
    <>
      {ingredients.id && <h1>Обновить Ингредиент: {ingredients.name}</h1>}
      {!ingredients.id && <h1>Новый Ингредиент</h1>}

      <div className="card animated fadeInDown">
        {loading && <div className="loading">Загрузка...</div>}
        {!loading && (
          <form onSubmit={onSubmit} className="auth-form">
            <div className="form-group">
              <input
                value={ingredients.name}
                onChange={ev => setIngredients({ ...ingredients, name: ev.target.value })}
                placeholder="Название"
                className="input"
              />
            </div>

            <div className="form-group">
              <select
                value={ingredients.type}
                onChange={ev => setIngredients({ ...ingredients, type: ev.target.value })}
                className="input"
              >
                <option value="">Выберите тип</option>
                <option value="Овощи">Овощи</option>
                <option value="Фрукты">Фрукты</option>
                <option value="Мясо">Мясо</option>
                <option value="Птица">Птица</option>
                <option value="Морепродукты">Морепродукты</option>
                <option value="Молочные продукты">Молочные продукты</option>
                <option value="Яйца">Яйца</option>
                <option value="Зерновые">Зерновые</option>
                <option value="Бобовые">Бобовые</option>
                <option value="Орехи и семена">Орехи и семена</option>
                <option value="Специи">Специи</option>
                <option value="Травы">Травы</option>
                <option value="Масла и жиры">Масла и жиры</option>
                <option value="Соусы">Соусы</option>
                <option value="Выпечка">Выпечка</option>
                <option value="Сладости">Сладости</option>
                <option value="Сок">Сок</option>
                <option value="Приправы">Приправы</option>
                <option value=">Мука и смеси">Мука и смеси</option>
              </select>
            </div>

            <div className="form-group">
              <label>Аллергены:</label>
              <select
                multiple
                value={selectedAllergens}
                onChange={e => {
                  const options = Array.from(e.target.selectedOptions);
                  const values = options.map(option => option.value);
                  setSelectedAllergens(values);
                }}
                className="input"
                style={{ height: '120px' }}
              >
                {allergens.map(allergen => (
                  <option key={allergen.id} value={allergen.id}>
                    {allergen.name} (ID: {allergen.id})
                  </option>
                ))}
              </select>
              <small>Для выбора нескольких: Ctrl + клик или Shift + диапазон</small>
            </div>

            <button className="btn btn-primary" style={{ width: '100%' }}>
              Сохранить
            </button>
          </form>
        )}
      </div>
    </>
  )

}

export default IngredientFormRestaurant