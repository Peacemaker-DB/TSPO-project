import { useEffect, useState } from "react";
import axiosClient from "../../axios-client.js";
import { useNavigate, Link } from "react-router-dom";
import { useStateContext } from "../../context/ContextProvider.jsx";
import '../../styles.css';
function AllergenTable() {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [ingredients, setIngredients] = useState([]);
  const [allergens, setAllergens] = useState([]);
  const [ingredients_allergens, setIngredientsAllergens] = useState([]);
  const [allergens_users, setAllergensUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const { setNotification } = useStateContext()

  useEffect(() => {
    getAllergen();
    getClients();
    getAllergen_Users();
    getIngredients();
    getIngredienAllergen();
  }, [])

  const getAllergen = () => {
    setLoading(true);
    axiosClient.get('/allergens')
      .then(({ data }) => {
        setLoading(false);
        setAllergens(data.data);
      })
      .catch(() => {
        setLoading(false);
      });
  }

  const getAllergen_Users = () => {
    setLoading(true);
    axiosClient.get('/allergen_user')
      .then(({ data }) => {
        setLoading(false);
        setAllergensUsers(data.data);
      })
      .catch(() => {
        setLoading(false);
      });
  }
  const getClients = () => {
    setLoading(true)
    axiosClient.get('/users')
      .then(({ data }) => {
        setLoading(false)
        setUsers(data.data)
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

  const onDeleteClick = allergenId => {
    if (!window.confirm("Вы уверены, что хотите удалить этот аллерген?")) {
      return;
    }
    axiosClient.delete(`/allergens/${allergenId}`)
      .then(() => {
        setNotification('Аллерген был успешно удален');
        navigate("/admin/allergen")

      })
      .catch(error => {
        console.error('Ошибка при удалении:', error);
        setNotification('Произошла ошибка при удалении');
      });
  }

  const getUsersIdsByAllergen = (allergensId) => {
    return allergens_users.filter(au => au.id_allergen === allergensId).map(au => au.id_user).join(', ');
  };

  const getNameUsersByIds = (userId) => {
    if (!userId) return '';
    const idArray = userId.split(', ').map(Number);
    return users.filter(a => idArray.includes(a.id)).map(a => a.name).join(', ');
  };

  const getIngredienIdsByAllergen = (allergensId) => {
    return ingredients_allergens.filter(au => au.id_allergen === allergensId).map(au => au.id_ingredients).join(', ');
  };

  const getNameIngredienByIds = (ingredienId) => {
    if (!ingredienId) return '';
    const idArray = ingredienId.split(', ').map(Number);
    return ingredients.filter(a => idArray.includes(a.id)).map(a => a.name).join(', ');
  };

  return (
    <div className="dishes-table">
      <div className="table-header">
        <h1>Аллергены Клиентов</h1>
        <Link to="new" className="btn btn-primary">
          Добавить новый Аллерген
        </Link>
      </div>

      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Название</th>
            <th>ID Клиента</th>
            <th>Имя Клиента</th>
            <th>ID Ингредиента</th>
            <th>Имя Ингредиента</th>
            <th>Действия</th>
          </tr>
        </thead>

        <tbody>
          {loading ? (
            <tr>
              <td colSpan="7" className="loading">
                Загрузка...
              </td>
            </tr>
          ) : (
            allergens.map(allergen => (
              <tr key={allergen.id}>
                <td>{allergen.id}</td>
                <td>{allergen.name}</td>
                <td className="ids-list">
                  {getUsersIdsByAllergen(allergen.id)}
                </td>
                <td className="names-list">
                  {getNameUsersByIds(getUsersIdsByAllergen(allergen.id))}
                </td>
                <td className="ids-list">
                  {getIngredienIdsByAllergen(allergen.id)}
                </td>
                <td className="names-list">
                  {getNameIngredienByIds(getIngredienIdsByAllergen(allergen.id))}
                </td>
                <td className="actions">
                  <Link
                    to={`${allergen.id}`}
                    className="btn btn-secondary"
                  >
                    Изменить
                  </Link>
                  <button
                    onClick={ev => onDeleteClick(allergen.id)}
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
    </div>
  );


}
export default AllergenTable;