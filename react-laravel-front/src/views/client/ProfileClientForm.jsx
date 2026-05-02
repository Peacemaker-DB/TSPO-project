import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import axiosClient from "../../axios-client.js";
import { useStateContext } from "../../context/ContextProvider.jsx";
import '../../styles.css';


export default function ProfileClientForm() {
  const navigate = useNavigate();
  let { id } = useParams();
  const [allergens, setAllergens] = useState([]);
  const [allergenName, setAllergenName] = useState('');
  const [status, setStatus] = useState('');
  let clientID, clientsData
  const [allergens_users, setAllergensUsers] = useState([]);
  const [selectedAllergens, setSelectedAllergens] = useState([]);
  const [user, setUser] = useState({
    id: null,
    name: '',
    phone_number: '',
    email: '',
    role: '',
    password: '',
    password_confirmation: ''
  })
  const [errors, setErrors] = useState(null)
  const [loading, setLoading] = useState(false)
  const { setNotification } = useStateContext()

  useEffect(() => {
    getAllergen_Users();
    getAllergen();
    setSelectedAllergens([]);
    if (id) {
      setLoading(true)
      axiosClient.get(`/user/users/${id}`)
        .then(({ data }) => {
          setLoading(false)
          getAllergen_Users();
          getAllergen();
          setUser(data);
          clientsData = user.id
          clientID = user.id
          const userAllergens = allergens_users.filter(au => au.id_user === user.id).map(au => au.id_allergen);
          setSelectedAllergens(userAllergens);
        })
        .catch(() => {
          setLoading(false)
        })
    }
  }, [id])


  const getAllergen_Users = () => {
    axiosClient.get('/user/allergen_user')
      .then(({ data }) => {
        setLoading(false)
        setAllergensUsers(data.data)
      })
      .catch(() => {
        setLoading(false)
      })
  }

  const getAllergen = () => {
    setLoading(true);
    axiosClient.get('/user/allergens')
      .then(({ data }) => {
        setLoading(false);
        setAllergens(data.data);
      })
      .catch(() => {
        setLoading(false);
      });
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log(user.id)
    console.log(allergenName)
    try {
      await axiosClient.post('/user/allergens/request-allergen', {
        user_id: Number(user.id),
        allergen_name: allergenName,
      });

      setStatus('Запрос отправлен администратору.');
      setAllergenName('');
    } catch (error) {
      setStatus('Ошибка при отправке запроса.');
    }
  };

  const onSubmit = async (ev) => {
    ev.preventDefault()
    if (user.id) {
      axiosClient.put(`/user/users/${user.id}`, user)
        .then(async () => {
          setNotification('Клиент был успешно обновлен')
          const userAllergens = allergens_users.filter(au => au.id_user === user.id);
          await Promise.all(userAllergens.map(au => axiosClient.delete(`/user/allergen_user/${au.id}`)));
          await Promise.all(selectedAllergens.map(allergenId => axiosClient.post('/user/allergen_user', {
            id_user: user.id,
            id_allergen: allergenId
          })
          ));
          navigate('/client')
        })
        .catch(err => {
          const response = err.response;
          if (response && response.status === 422) {
            setErrors(response.data.errors)
          }
        })
    }
  }

  const onDeleteClick = allergen_user => {
    if (!window.confirm("Вы уверены, что хотите удалить эту связь?")) {
      return
    }
    axiosClient.delete(`/user/allergen_user/${allergen_user.id}`)
      .then(() => {
        setNotification('Связь был успешно удален')
      })
  }



  const getNameAllergenByIds = (allergensId) => {
    if (!allergensId) return '';
    const idArray = allergensId.split(', ').map(Number);
    return allergens.filter(a => idArray.includes(a.id)).map(a => a.name).join(', ');
  };
  return (
    <>
      {user.id && <h1>Обновить Клиента: {user.name}</h1>}
      {!user.id && <h1>Новый Клиент</h1>}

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
                value={user.name}
                onChange={ev => setUser({ ...user, name: ev.target.value })}
                placeholder="Имя"
                className="input"
              />
            </div>

            <div className="form-group">
              <input
                value={user.phone_number}
                onChange={ev => setUser({ ...user, phone_number: ev.target.value })}
                placeholder="Номер телефона"
                className="input"
              />
            </div>

            <div className="form-group">
              <input
                value={user.email}
                onChange={ev => setUser({ ...user, email: ev.target.value })}
                placeholder="Email"
                className="input"
              />
            </div>

            <div className="form-group">
              <input
                type="password"
                onChange={ev => setUser({ ...user, password: ev.target.value })}
                placeholder="Пароль"
                className="input"
              />
            </div>

            <div className="form-group">
              <input
                type="password"
                onChange={ev => setUser({ ...user, password_confirmation: ev.target.value })}
                placeholder="Подтверждение пароля"
                className="input"
              />
            </div>

            <div className="form-group">
              <label>Существующие Аллергены:</label>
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

        <div style={{ marginTop: '2rem' }}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              value={allergenName}
              onChange={(e) => setAllergenName(e.target.value)}
              placeholder="Введите название аллергена"
              className="input input-bordered w-full"
              required
            />
            <button type="submit" className="btn btn-secondary">
              Моего аллергена нет
            </button>
            {status && <p>{status}</p>}
          </form>
        </div>

        {user.id && (
          <div className="dishes-table" style={{ marginTop: '2rem' }}>
            <table>
              <thead>
                <tr>
                  <th>Название</th>
                  <th>Действия</th>
                </tr>
              </thead>
              <tbody>
                {allergens_users
                  .filter(au => au.id_user === user.id)
                  .map(u => (
                    <tr key={u.id}>
                      <td>{getNameAllergenByIds(String(u.id_allergen))}</td>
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