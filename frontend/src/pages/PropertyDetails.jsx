import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import api from '../lib/api.js';
import { useI18n } from '../i18n/I18nContext.jsx';
import { amenityLabel, countLabel, formatRating } from '../lib/listing.js';
import BookingCard from '../components/booking/BookingCard.jsx';

const LOCAL_PHOTOS = ['/1.jpg', '/2.jpg', '/3.jpg', '/4.jpg', '/5.jpg'];
const BACKEND_URL = 'http://localhost:8000';

export default function PropertyDetails() {
  const { t, locale } = useI18n();
  const { id } = useParams();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/properties/${id}`)
      .then((res) => setProperty(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="py-16 text-center text-sm text-[#6A6A6A]">{t('common.loading')}</div>;
  if (!property) return <div className="py-16 text-center text-sm text-red-500">{t('listing.notFound')}</div>;

  // Проверяем, есть ли у квартиры настоящие загруженные фото (не picsum.photos)
  const realImages = (property.images || [])
    .map((img) => img.image_path || img.url)
    .filter((path) => path && !path.includes('picsum.photos'))
    .map((path) => (path.startsWith('http') ? path : `${BACKEND_URL}${path}`));

  // Если загружены свои фото — берем ТОЛЬКО их. Если нет (демо-квартира) — берем 5 локальных
  const photos = realImages.length > 0 ? realImages : LOCAL_PHOTOS;

  return (
    <div className="mx-auto max-w-6xl pb-16 pt-2 text-[#222222]">
      {/* Заголовок и рейтинг */}
      <div className="mt-4">
        <h1 className="text-[26px] font-semibold leading-tight">{property.title}</h1>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
          <span className="font-semibold">★ {formatRating(locale)}</span>
          <span>·</span>
          <span className="font-semibold underline">
            {property.city}, {property.country}
          </span>
          <span>·</span>
          <span className="text-[#6A6A6A]">{property.address}</span>
        </div>
      </div>

      {/* Адаптивная галерея под реальное количество загруженных фото */}
      <div className="mt-6 overflow-hidden rounded-2xl">
        {photos.length === 1 && (
          <img
            src={photos[0]}
            alt={property.title}
            className="aspect-[16/9] max-h-[460px] w-full object-cover"
          />
        )}

        {photos.length === 2 && (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {photos.map((url, idx) => (
              <img key={idx} src={url} alt={property.title} className="aspect-[4/3] w-full object-cover" />
            ))}
          </div>
        )}

        {photos.length >= 3 && photos.length < 5 && (
          <div className="grid grid-cols-1 gap-2 lg:h-[400px] lg:grid-cols-3 lg:grid-rows-2">
            <div className="lg:col-span-2 lg:row-span-2">
              <img src={photos[0]} alt={property.title} className="aspect-[16/9] w-full object-cover lg:h-full" />
            </div>
            {photos.slice(1, 3).map((url, idx) => (
              <div key={idx} className="hidden lg:block">
                <img src={url} alt={property.title} className="h-full w-full object-cover" />
              </div>
            ))}
          </div>
        )}

        {photos.length >= 5 && (
          <div className="grid grid-cols-1 gap-2 lg:h-[420px] lg:grid-cols-4 lg:grid-rows-2">
            <div className="lg:col-span-2 lg:row-span-2">
              <img
                src={photos[0]}
                alt={property.title}
                className="aspect-[16/9] w-full object-cover transition hover:brightness-90 lg:h-full"
              />
            </div>
            {photos.slice(1, 5).map((photoUrl, idx) => (
              <div key={idx} className="hidden lg:block">
                <img
                  src={photoUrl}
                  alt={`${property.title} ${idx + 2}`}
                  className="h-full w-full object-cover transition hover:brightness-90"
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Описание и карточка бронирования */}
      <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between border-b border-gray-200 pb-6">
            <div>
              <h2 className="text-[22px] font-semibold">
                {t('listing.hostedBy', { name: property.host?.name || 'Alex' })}
              </h2>
              <p className="mt-1 text-base text-[#222222]">
                {[
                  countLabel(t, locale, 'listing.guests', property.max_guests),
                  countLabel(t, locale, 'listing.bedrooms', property.bedrooms),
                  countLabel(t, locale, 'listing.beds', property.beds),
                  countLabel(t, locale, 'listing.bathrooms', property.bathrooms),
                ].join(' · ')}
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#222222] text-lg font-semibold text-white">
              {(property.host?.name || 'H').toUpperCase()}
            </div>
          </div>

          <div className="border-b border-gray-200 py-6">
            <p className="whitespace-pre-line text-base leading-relaxed text-[#222222]">
              {property.description}
            </p>
          </div>

          {property.amenities?.length > 0 && (
            <div className="py-6">
              <h3 className="mb-4 text-[22px] font-semibold">{t('listing.amenitiesTitle')}</h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {property.amenities.map((amenity) => (
                  <div key={amenity.id} className="flex items-center gap-3 text-base">
                    <span className="text-lg">✓</span>
                    <span>{amenityLabel(t, amenity)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div>
          <BookingCard property={property} />
        </div>
      </div>
    </div>
  );
}
