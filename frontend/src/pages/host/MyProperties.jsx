import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import api from '../../lib/api.js';
import { cardPhoto } from '../../lib/listing.js';

export default function MyProperties() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/my-properties')
      .then((res) => setProperties(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Удалить это объявление?')) return;
    try {
      await api.delete(`/properties/${id}`);
      setProperties((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      alert('Ошибка при удалении');
    }
  };

  if (loading) return <div className="py-16 text-center text-sm text-[#6A6A6A]">Загрузка ваших объявлений...</div>;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 text-[#222222]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Мои объявления</h1>
          <p className="mt-1 text-sm text-[#6A6A6A]">Управляйте вашими объектами недвижимости</p>
        </div>
        <Link
          to="/host/properties/new"
          className="rounded-xl bg-[#FF385C] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#e03150]"
        >
          + Добавить жилье
        </Link>
      </div>

      {properties.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-gray-300 p-12 text-center">
          <p className="text-base font-medium">У вас пока нет объявлений</p>
          <Link to="/host/properties/new" className="mt-3 inline-block text-sm font-semibold text-[#FF385C] underline">
            Создать первое объявление
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {properties.map((property) => (
            <div key={property.id} className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
              <img
                src={cardPhoto(property)}
                alt={property.title}
                className="aspect-video w-full object-cover bg-gray-100"
              />
              <div className="p-4">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium">
                    {property.status}
                  </span>
                  <span className="font-semibold">${Number(property.price_per_night).toFixed(0)} / ночь</span>
                </div>
                <h3 className="mt-2 truncate font-semibold">{property.title}</h3>
                <p className="text-sm text-[#6A6A6A]">{property.city}, {property.country}</p>

                <div className="mt-4 flex items-center gap-2 border-t pt-3">
                  <Link
                    to={`/properties/${property.id}`}
                    className="flex-1 rounded-lg border border-gray-300 py-2 text-center text-xs font-semibold hover:bg-gray-50"
                  >
                    Открыть
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(property.id)}
                    className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                  >
                    Удалить
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}