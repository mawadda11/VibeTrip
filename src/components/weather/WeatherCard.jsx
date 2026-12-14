/**
 * Compact live-weather card with an indoor/outdoor recommendation.
 * Shows real OpenWeather data only (see services/weatherService.js).
 */
import { Droplets, House, Sun, Wind } from 'lucide-react';
import './WeatherCard.css';

function WeatherCard({ weather }) {
  const { advice } = weather;
  const isOutdoor = advice.setting === 'outdoor';

  return (
    <section className="weather-card" aria-label={`Live weather in ${weather.city}`}>
      <div className="weather-card__top">
        {weather.icon ? (
          <img className="weather-card__icon" src={weather.icon} alt="" width="48" height="48" />
        ) : (
          <Sun size={28} aria-hidden="true" />
        )}
        <div className="weather-card__now">
          <span className="weather-card__label">{weather.city} · Live weather</span>
          <span className="weather-card__temp">
            <span className="mono">{weather.temperature}°C</span> · {weather.description}
          </span>
        </div>
        <span className={`badge ${isOutdoor ? 'badge--success' : 'badge--warning'}`}>
          {isOutdoor ? 'Outdoor friendly' : 'Indoor day'}
        </span>
      </div>
      <ul className="weather-card__stats">
        <li>
          <Droplets size={14} aria-hidden="true" />
          <span className="mono">{weather.humidity}%</span> humidity
        </li>
        <li>
          <Wind size={14} aria-hidden="true" />
          <span className="mono">{Math.round(weather.windSpeed * 3.6)} km/h</span> wind
        </li>
        <li>
          <span className="mono">{weather.feelsLike}°C</span> feels like
        </li>
      </ul>
      <p className="weather-card__advice">
        {isOutdoor ? <Sun size={14} aria-hidden="true" /> : <House size={14} aria-hidden="true" />}
        {advice.reason}
      </p>
    </section>
  );
}

export default WeatherCard;
