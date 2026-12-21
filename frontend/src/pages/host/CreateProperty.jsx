import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router';
import api from '../../lib/api.js';

export default function CreateProperty() {
  const navigate = useNavigate();
  const [amenitiesList, setAmenitiesList] = useState([]);
  const [images, setImages] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    property_type: 'apartment',
    country: '',
    city: '',
    address: '',
    price_per_night: 100,
    max_guests: 2,
    bedrooms: 1,
    beds: 1,
    bathrooms: 1,
    status: 'published',
    amenities: [],
  });

  useEffect(() => {
    api.get('/amenities')
      .then((res) => setAmenitiesList(res.data.data || res.data))
      .catch((err) => console.error('Ошибка загрузки удобств:', err));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAmenityToggle = (id) => {
    setFormData((prev) => {
      const exists = prev.amenities.includes(id);
      return {
        ...prev,
        amenities: exists
          ? prev.amenities.filter((item) => item !== id)
          : [...prev.amenities, id],
      };
    });
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    setImages(files);
    setPreviews(files.map((file) => URL.createObjectURL(file)));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const payload = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (key === 'amenities') {
          value.forEach((amenityId) => payload.append('amenities[]', amenityId));
        } else {
          payload.append(key, value);
        }
      });

      images.forEach((file) => {
        payload.append('images[]', file);
      });

      const res = await api.post('/properties', payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const createdId = res.data.data?.id || res.data.id;
      navigate(`/properties/${createdId}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Ошибка при создании объявления');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 text-[#222222]">
      <Link to="/host/properties" className="text-sm font-medium text-[#6A6A6A] hover:text-[#222222]">
        ← К моим объявлениям
      </Link>

      <h1 className="mt-3 text-2xl font-semibold sm:text-3xl">Новое объявление</h1>
      <p className="mt-1 text-sm text-[#6A6A6A]">Заполните детали жилья и загрузите фотографии.</p>

      {error && (
        <div className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-6">
        {/* Фотографии */}
        <div className="space-y-3 rounded-2xl border border-gray-200 bg-white p-6">
          <h2 className="text-lg font-semibold">Фотографии жилья</h2>
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={handleImageChange}
            className="block w-full text-sm text-gray-600 file:mr-4 file:rounded-xl file:border-0 file:bg-[#FF385C] file:px-4 file:py-2.5 file:text-sm file:font-semibold file:text-white hover:file:bg-[#e03150]"
          />
          {previews.length > 0 && (
            <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-5">
              {previews.map((src, idx) => (
                <img
                  key={idx}
                  src={src}
                  alt="Preview"
                  className="aspect-square w-full rounded-xl object-cover border"
                />
              ))}
            </div>
          )}
        </div>

        {/* Основное */}
        <div className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6">
          <h2 className="text-lg font-semibold">Основная информация</h2>
          <div>
            <label className="block text-sm font-medium">Название</label>
            <input
              type="text"
              name="title"
              required
              placeholder="Уютная студия в центре"
              value={formData.title}
              onChange={handleChange}
              className="mt-1 w-full rounded-xl border border-gray-300 p-3 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium">Тип жилья</label>
              <select
                name="property_type"
                value={formData.property_type}
                onChange={handleChange}
                className="mt-1 w-full rounded-xl border border-gray-300 p-3 text-sm"
              >
                <option value="apartment">Квартира</option>
                <option value="house">Дом</option>
                <option value="villa">Вилла</option>
                <option value="cabin">Коттедж</option>
                <option value="studio">Студия</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium">Статус</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="mt-1 w-full rounded-xl border border-gray-300 p-3 text-sm"
              >
                <option value="published">Опубликовать сразу</option>
                <option value="draft">Сохранить как черновик</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium">Описание</label>
            <textarea
              name="description"
              required
              rows="4"
              value={formData.description}
              onChange={handleChange}
              className="mt-1 w-full rounded-xl border border-gray-300 p-3 text-sm"
            />
          </div>
        </div>

        {/* Адрес */}
        <div className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6">
          <h2 className="text-lg font-semibold">Расположение</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium">Страна</label>
              <input type="text" name="country" required value={formData.country} onChange={handleChange} className="mt-1 w-full rounded-xl border border-gray-300 p-3 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium">Город</label>
              <input type="text" name="city" required value={formData.city} onChange={handleChange} className="mt-1 w-full rounded-xl border border-gray-300 p-3 text-sm" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium">Адрес</label>
            <input type="text" name="address" required value={formData.address} onChange={handleChange} className="mt-1 w-full rounded-xl border border-gray-300 p-3 text-sm" />
          </div>
        </div>

        {/* Параметры и цена */}
        <div className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6">
          <h2 className="text-lg font-semibold">Параметры и цена</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
            <div>
              <label className="block text-xs font-medium text-[#6A6A6A]">Цена / ночь ($)</label>
              <input type="number" name="price_per_night" min="1" required value={formData.price_per_night} onChange={handleChange} className="mt-1 w-full rounded-xl border border-gray-300 p-2.5 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6A6A6A]">Гостей</label>
              <input type="number" name="max_guests" min="1" required value={formData.max_guests} onChange={handleChange} className="mt-1 w-full rounded-xl border border-gray-300 p-2.5 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6A6A6A]">Спален</label>
              <input type="number" name="bedrooms" min="0" required value={formData.bedrooms} onChange={handleChange} className="mt-1 w-full rounded-xl border border-gray-300 p-2.5 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6A6A6A]">Кроватей</label>
              <input type="number" name="beds" min="1" required value={formData.beds} onChange={handleChange} className="mt-1 w-full rounded-xl border border-gray-300 p-2.5 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6A6A6A]">Ванных</label>
              <input type="number" step="0.5" name="bathrooms" min="0.5" required value={formData.bathrooms} onChange={handleChange} className="mt-1 w-full rounded-xl border border-gray-300 p-2.5 text-sm" />
            </div>
          </div>
        </div>

        {/* Удобства */}
        {amenitiesList.length > 0 && (
          <div className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6">
            <h2 className="text-lg font-semibold">Удобства</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {amenitiesList.map((amenity) => (
                <label key={amenity.id} className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-gray-200 p-3 text-sm hover:bg-gray-50">
                  <input
                    type="checkbox"
                    checked={formData.amenities.includes(amenity.id)}
                    onChange={() => handleAmenityToggle(amenity.id)}
                    className="h-4 w-4 accent-[#FF385C]"
                  />
                  <span>{amenity.name}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-[#FF385C] py-3.5 text-base font-semibold text-white transition hover:bg-[#e03150] disabled:opacity-50"
        >
          {loading ? 'Сохранение...' : 'Создать объявление'}
        </button>
      </form>
    </div>
  );
}