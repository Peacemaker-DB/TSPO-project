import { useEffect, useState } from "react";
import axiosClient from "../../axios-client.js";
import { Link, Outlet } from "react-router-dom";
import { useStateContext } from "../../context/ContextProvider.jsx";
import '../../styles.css';
function IngredientTable() {
  const [ingredients, setIngredients] = useState([]);
  const [allergens, setAllergens] = useState([]);
  const [ingredients_allergens, setIngredientsAllergens] = useState([]);
  const [loading, setLoading] = useState(false);
  const { setNotification } = useStateContext()

  useEffect(() => {
    getIngredients();
    getAllergen();
    getIngredienAllergen();
  }, [])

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

  const getIngredienAllergen = () => {
    axiosClient.get('/ingredients_allergens')
      .then(({ data }) => {
        setLoading(false)
        setIngredientsAllergens(data.data)
      })
      .catch(() => {
        setLoading(false)
      })
  }

  const onDeleteClick = ingredien => {
    if (!window.confirm("Вы уверены, что хотите удалить этот ингредиент?")) {
      return
    }
    console.log(ingredien);
    axiosClient.delete(`/ingredients/${ingredien}`)
      .then(() => {
        setNotification('Ингредиент был успешно удален')
        getIngredients()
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
    <div className="dishes-table">
      <div className="table-header">
        <h1>Ингредиенты и Связи с Аллергенами</h1>
        <Link to="new" className="btn btn-primary">
          Добавить новый Ингредиент
        </Link>
      </div>

      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Название</th>
            <th>Тип</th>
            <th>ID Аллергена</th>
            <th>Название Аллергена</th>
            <th>Действия</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan="6" className="loading">
                Загрузка...
              </td>
            </tr>
          ) : (
            ingredients.map(ingredient => (
              <tr key={ingredient.id}>
                <td>{ingredient.id}</td>
                <td>{ingredient.name}</td>
                <td>{ingredient.type}</td>
                <td className="ids-list">
                  {getAllergenIdsByIngredien(ingredient.id)}
                </td>
                <td className="names-list">
                  {getNameAllergenByIds(getAllergenIdsByIngredien(ingredient.id))}
                </td>
                <td className="actions">
                  <Link
                    to={`${ingredient.id}`}
                    className="btn btn-secondary"
                  >
                    Изменить
                  </Link>
                  <button
                    onClick={ev => onDeleteClick(ingredient.id)}
                    className="btn btn-danger"
                  >
                    Удалить
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      <main>
        <Outlet />
      </main>
    </div>
  );


}
export default IngredientTable;