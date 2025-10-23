import React from "react";

export default function WeatherCard({ weather }) {
    if (!weather) return null;

    return (
        <div className="card">
            <h3>
                {weather.city}, {weather.country}
            </h3>
            <p>Температура: {weather.temp} °C</p>
            <p>Ветер: {weather.wind} м/с</p>
            <p>Влажность: {weather.humidity} %</p>
        </div>
    );
}
