import { Link, useNavigate, useOutletContext } from "react-router-dom";
import { createRef, useState } from "react";
import axiosClient from "../axios-client.js";
import { useStateContext } from "../context/ContextProvider.jsx";
import '../styles.css';

export default function Signup() {
  const { userType } = useOutletContext();
  const navigate = useNavigate();
  const [errors, setErrors] = useState(null);
  const { setUser, setToken } = useStateContext();

  const emailRef = createRef();
  const passwordRef = createRef();
  const passwordConfirmationRef = createRef();

  const nameRef = createRef();
  const phoneRef = createRef();

  const restaurantNameRef = createRef();
  const restaurantAboutRef = createRef();

  const onSubmit = ev => {
    ev.preventDefault();

    const basePayload = {
      email: emailRef.current.value,
      password: passwordRef.current.value,
      password_confirmation: passwordConfirmationRef.current.value,
    };



    const payload = userType === 'restaurant' ? {
      ...basePayload,
      name: restaurantNameRef.current.value,
      phone_number: phoneRef.current.value,
      about: restaurantAboutRef.current.value,
    } : {
      ...basePayload,
      name: nameRef.current.value,
      phone_number: phoneRef.current.value,
    };

    const signupUrl = userType === 'restaurant' ? '/restaurant/signup' : '/user/signup';

    axiosClient.post(signupUrl, payload)
      .then(({ data }) => {
        let userData
        if (userType === 'restaurant') {
          userData = {
            ...data.restaurant
          };
        } else {
          userData = {
            ...data.user
          };
        }
        setUser(userData);
        setToken(data.access_token);
        if (userType === 'restaurant') {
          navigate('/NoReg')
        } else {
          navigate('/client')
        }
      })
      .catch(err => {
        const response = err.response;
        if (response && response.status === 422) {
          setErrors(response.data.errors);
        }
      });
  }

  return (
    <div className="auth-form">
      <form onSubmit={onSubmit}>
        <h1>{userType === 'restaurant' ? 'Регистрация ресторана' : 'Регистрация клиента'}</h1>
        {errors && (
          <div className="alert">
            {Object.keys(errors).map(key => (
              <p key={key}>{errors[key][0]}</p>
            ))}
          </div>
        )}
        <div className="form-group">
          <input
            ref={emailRef}
            type="email"
            placeholder="Email"
            required
          />
        </div>
        <div className="form-group">
          <input
            ref={passwordRef}
            type="password"
            placeholder="Пароль"
            required
          />
        </div>

        <div className="form-group">
          <input
            ref={passwordConfirmationRef}
            type="password"
            placeholder="Подтверждение пароля"
            required
          />
        </div>
        {userType !== 'restaurant' && (
          <>
            <div className="form-group">
              <input
                ref={nameRef}
                type="text"
                placeholder="Ваше имя"
                required
              />
            </div>
            <div className="form-group">
              <input
                ref={phoneRef}
                type="tel"
                placeholder="Номер телефона"
                required
                pattern="^(\+7|8)[0-9]{10}$"
                onChange={(e) => {
                  const value = e.target.value.replace(/[^\d+]/g, '');
                  const isValid = /^(\+7|8)[0-9]{10}$/.test(value);

                  if (!isValid) {
                    e.target.setCustomValidity('Введите номер в формате +79161234567 или 89161234567');
                  } else {
                    e.target.setCustomValidity('');
                  }
                }}
              />
            </div>
          </>
        )}

        {userType === 'restaurant' && (
          <>
            <div className="form-group">
              <input
                ref={restaurantNameRef}
                type="text"
                placeholder="Название ресторана"
                required
              />
            </div>
            <div className="form-group">
              <input
                ref={phoneRef}
                type="tel"
                placeholder="Номер телефона"
                required
                pattern="^(\+7|8)[0-9]{10}$"
                onChange={(e) => {
                  const value = e.target.value.replace(/[^\d+]/g, '');
                  const isValid = /^(\+7|8)[0-9]{10}$/.test(value);

                  if (!isValid) {
                    e.target.setCustomValidity('Введите номер в формате +79161234567 или 89161234567');
                  } else {
                    e.target.setCustomValidity('');
                  }
                }}
              />
            </div>
            <div className="form-group">
              <input
                ref={restaurantAboutRef}
                type="text"
                placeholder="Юридическая информация"
                required
              />
            </div>
          </>
        )}

        <button className="btn btn-primary" style={{ width: '100%' }}>
          {userType === 'restaurant' ? 'Зарегистрировать ресторан' : 'Зарегистрироваться'}
        </button>

        <div className="switch-links">
          <p>
            Уже есть аккаунт?{' '}
            <Link to="/login">Войти</Link>
          </p>
        </div>
      </form>
    </div>
  );
}