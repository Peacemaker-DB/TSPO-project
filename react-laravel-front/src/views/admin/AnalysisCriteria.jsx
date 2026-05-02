import { useEffect, useState } from "react";
import axiosClient from "../../axios-client.js";
import "../../styles.css";

export default function AnalysisCriteria() {
    const [criteria, setCriteria] = useState([]);
    const [editingId, setEditingId] = useState(null);
    const [message, setMessage] = useState("");

    const [form, setForm] = useState({
        name: "",
        keywordsText: "",
        type: "positive",
        weight: 1.0,
        is_active: true,
    });

    useEffect(() => {
        loadCriteria();
    }, []);

    const loadCriteria = async () => {
        try {
            const { data } = await axiosClient.get("/admin/gateway/analytics/criteria");
            setCriteria(data.data || []);
        } catch (error) {
            console.error("Ошибка загрузки критериев", error);
            setMessage("Не удалось загрузить критерии аналитики.");
        }
    };

    const keywordsFromText = (text) => {
        return text
            .split(/[\n,]/)
            .map((item) => item.trim())
            .filter(Boolean);
    };

    const keywordsToText = (keywords) => {
        if (!Array.isArray(keywords)) {
            return "";
        }

        return keywords.join(", ");
    };

    const resetForm = () => {
        setEditingId(null);
        setForm({
            name: "",
            keywordsText: "",
            type: "positive",
            weight: 1.0,
            is_active: true,
        });
    };

    const onSubmit = async (ev) => {
        ev.preventDefault();

        const payload = {
            name: form.name,
            keywords: keywordsFromText(form.keywordsText),
            type: form.type,
            weight: Number(form.weight),
            is_active: Boolean(form.is_active),
        };

        if (payload.keywords.length === 0) {
            setMessage("Укажите хотя бы одно ключевое слово.");
            return;
        }

        try {
            if (editingId) {
                await axiosClient.put(
                    `/admin/gateway/analytics/criteria/${editingId}`,
                    payload
                );

                setMessage("Критерий обновлён.");
            } else {
                await axiosClient.post("/admin/gateway/analytics/criteria", payload);
                setMessage("Критерий создан.");
            }

            resetForm();
            loadCriteria();
        } catch (error) {
            console.error("Ошибка сохранения критерия", error);
            setMessage("Не удалось сохранить критерий. Проверьте поля формы.");
        }
    };

    const startEdit = (criterion) => {
        setEditingId(criterion.id);
        setForm({
            name: criterion.name || "",
            keywordsText: keywordsToText(criterion.keywords),
            type: criterion.type || "positive",
            weight: criterion.weight || 1.0,
            is_active: Boolean(criterion.is_active),
        });
    };

    const disableCriterion = async (criterionId) => {
        if (!window.confirm("Отключить этот критерий?")) {
            return;
        }

        try {
            await axiosClient.delete(`/admin/gateway/analytics/criteria/${criterionId}`);
            setMessage("Критерий отключён. Для применения изменений запустите пересчёт аналитики.");
            loadCriteria();
        } catch (error) {
            console.error("Ошибка отключения критерия", error);
            setMessage("Не удалось отключить критерий.");
        }
    };

    return (
        <div className="dashboard-container">
            <h1>Критерии аналитики</h1>

            {message && <div className="alert">{message}</div>}

            <form className="card" onSubmit={onSubmit}>
                <h2>{editingId ? "Редактировать критерий" : "Создать критерий"}</h2>

                <div className="filters-container">
                    <input
                        type="text"
                        placeholder="Название критерия"
                        value={form.name}
                        onChange={(ev) => setForm({ ...form, name: ev.target.value })}
                    />

                    <select
                        value={form.type}
                        onChange={(ev) => setForm({ ...form, type: ev.target.value })}
                    >
                        <option value="positive">Положительный</option>
                        <option value="negative">Отрицательный</option>
                    </select>

                    <input
                        type="number"
                        min="0.01"
                        max="10"
                        step="0.1"
                        placeholder="Вес"
                        value={form.weight}
                        onChange={(ev) => setForm({ ...form, weight: ev.target.value })}
                    />

                    <button className="btn btn-primary" type="submit">
                        {editingId ? "Сохранить" : "Создать"}
                    </button>

                    {editingId && (
                        <button className="btn btn-secondary" type="button" onClick={resetForm}>
                            Отмена
                        </button>
                    )}
                </div>

                <div className="form-group">
                    <textarea
                        className="input microservice-textarea"
                        placeholder="Ключевые слова через запятую или с новой строки"
                        value={form.keywordsText}
                        onChange={(ev) =>
                            setForm({ ...form, keywordsText: ev.target.value })
                        }
                    />
                </div>

                <p className="microservice-hint">
                    Пример: обслуживание, официант, персонал. После изменения критериев
                    нужно запустить пересчёт аналитики.
                </p>
            </form>

            <div className="dishes-table">
                <h2>Список критериев</h2>

                <table>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Название</th>
                            <th>Ключевые слова</th>
                            <th>Тип</th>
                            <th>Вес</th>
                            <th>Активен</th>
                            <th>Действия</th>
                        </tr>
                    </thead>
                    <tbody>
                        {criteria.length === 0 ? (
                            <tr>
                                <td colSpan="7" className="no-results">
                                    Критерии не найдены
                                </td>
                            </tr>
                        ) : (
                            criteria.map((criterion) => (
                                <tr key={criterion.id}>
                                    <td>{criterion.id}</td>
                                    <td>{criterion.name}</td>
                                    <td className="truncate-text">
                                        {Array.isArray(criterion.keywords)
                                            ? criterion.keywords.join(", ")
                                            : "—"}
                                    </td>
                                    <td>
                                        {criterion.type === "positive"
                                            ? "Положительный"
                                            : "Отрицательный"}
                                    </td>
                                    <td>{criterion.weight}</td>
                                    <td>{criterion.is_active ? "Да" : "Нет"}</td>
                                    <td>
                                        <div className="actions">
                                            <button
                                                className="btn btn-secondary"
                                                onClick={() => startEdit(criterion)}
                                            >
                                                Изменить
                                            </button>

                                            <button
                                                className="btn btn-danger"
                                                onClick={() => disableCriterion(criterion.id)}
                                            >
                                                Отключить
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. Открыть:
   http://localhost:3000/admin/analysis-criteria

2. Создать критерий:
   Название: Хорошее обслуживание
   Ключевые слова: обслуживание, официант, персонал
   Тип: Положительный
   Вес: 2.0

3. Создать критерий:
   Название: Долгое ожидание
   Ключевые слова: долго, ожидание, ждали
   Тип: Отрицательный
   Вес: 1.5

4. Проверить, что критерии появились в таблице.

5. Эта страница обращается через монолит:
   /api/admin/gateway/analytics/criteria
*/