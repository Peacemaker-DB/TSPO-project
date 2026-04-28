import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { useStateContext } from "../../context/ContextProvider.jsx";
import axiosClient from "../../axios-client.js";
import '../../styles.css';
function IngredientForm() {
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
    console.log(idIng)
    console.log(dishesID)
    if (idIng) {
      setLoading(true)
      axiosClient.get(`/ingredients/${idIng}`)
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
    axiosClient.get('/allergens')
      .then(({ data }) => {
        setLoading(false)
        setAllergens(data.data)
      })
      .catch(() => {
        setLoading(false)
      })
  }

  const getIngredientsAllergen = () => {
    axiosClient.get('/ingredients_allergens')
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
    console.log(ingredients.name);
    formData.forEach(function (value, key) {
      object[key] = value;
    });
    let json = JSON.stringify(object);
    if (ingredients.id) {
      axiosClient.put(`/ingredients/${ingredients.id}`, json, {
        headers: {
          'Content-Type': 'application/json'
        }
      })
        .then(async () => {
          setNotification('Ингредиент был успешно обновлен')
          const ingredientsAllergens = ingredients_allergens.filter(ia => ia.id_ingredients === ingredients.id);
          await Promise.all(ingredientsAllergens.map(ia => axiosClient.delete(`/ingredients_allergens/${ia.id}`)));
          await Promise.all(selectedAllergens.map(allergenId => axiosClient.post('/ingredients_allergens', {
            id_ingredients: ingredients.id,
            id_allergen: allergenId
          })
          ));
          navigate('/admin/ingredients')
        })
        .catch(err => {
          const response = err.response;
          if (response && response.status === 422) {
          }
        })

    } else {
      axiosClient.post('/ingredients', formData)
        .then(async (response) => {
          const createdId = response.data.data.id;
          await Promise.all(selectedAllergens.map(allergenId => axiosClient.post('/ingredients_allergens', {
            id_ingredients: createdId,
            id_allergen: allergenId
          })
          ));
          setNotification('Ингредиент был успешно добавлен')
          if (dishesID) {
            const formData1 = new FormData();
            formData1.append('id_dishes', dishesID);
            formData1.append('id_ingredients', createdId);
            object = {};
            formData1.forEach(function (value, key) {
              object[key] = value;
            });
            axiosClient.post('/dishes_ingredients', formData1)
              .then(async () => {
                setNotification('Ингредиент был успешно обновлен')
              })
              .catch(err => {
                const response = err.response;
                if (response && response.status === 422) {
                }
              })
          } else {
            navigate('/admin/ingredients')
          }
        })
        .catch(err => {
          const response = err.response;
          if (response && response.status === 422) {
          }
        })
    }
  }

  const onDeleteClick = ingredien => {
    if (!window.confirm("Вы уверены, что хотите удалить эту Связь?")) {
      return
    }
    console.log(ingredien.id);
    axiosClient.delete(`/ingredients_allergens/${ingredien.id}`)
      .then(() => {
        setNotification('Связь былв успешнв удалена')
      })
  }

  const getAllergenIdsByIngredien = (ingredienId) => {
    return ingredients_allergens.filter(au => au.id_ingredients === ingredienId).map(au => au.id_allergen).join(', ');
  };

  const getNameAllergenByIds = (allergenId) => {
    if (!allergenId) return '';
    const idArray = allergenId.split(', ').map(Number);
    return allergens.filter(a => idArray.includes(a.id)).map(a => a.name).join(', ');
  };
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

        {ingredients.id && (
          <div className="dishes-table" style={{ marginTop: '2rem' }}>
            <table>
              <thead>
                <tr>
                  <th>ID Аллергена</th>
                  <th>Название</th>
                  <th>Действия</th>
                </tr>
              </thead>
              <tbody>
                {ingredients_allergens
                  .filter(ia => ia.id_ingredients === ingredients.id)
                  .map(u => (
                    <tr key={u.id}>
                      <td>{getAllergenIdsByIngredien(u.id)}</td>
                      <td>{getNameAllergenByIds(getAllergenIdsByIngredien(u.id))}</td>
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
  )

}

export default IngredientForm