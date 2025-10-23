import React, { useState, useEffect } from "react";
import SearchBar from "./SearchBar";
import WeatherCard from "./WeatherCard";
import ErrorMessage from "./ErrorMessage";
import "./App.css";

export default function App() {
    const [city, setCity] = useState("Almaty");
    const [country, setCountry] = useState("");
    const [weather, setWeather] = useState(null);
    const [citiesByCountry, setCitiesByCountry] = useState([]);
    const [randomCities, setRandomCities] = useState([]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);


    const countryCities = {
        JP: ["Tokyo", "Osaka", "Kyoto", "Nagoya", "Sapporo", "Fukuoka"],
        US: ["New York", "Los Angeles", "Chicago", "Houston", "Miami", "Seattle"],
        GB: ["London", "Manchester", "Liverpool", "Birmingham", "Edinburgh", "Leeds"],
        KZ: ["Almaty", "Astana", "Shymkent", "Karaganda", "Atyrau", "Aktobe"],
        CA: ["Toronto", "Vancouver", "Montreal", "Ottawa", "Calgary", "Edmonton"],
        DE: ["Berlin", "Munich", "Hamburg", "Cologne", "Frankfurt", "Stuttgart"],
    };


    async function getWeather(cityName) {
        try {
            setError("");
            setLoading(true);
            setWeather(null);
            setCitiesByCountry([]);

            let geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${cityName}&count=1&language=ru`;
            if (country) geoUrl += `&country_code=${country}`;

            const geoRes = await fetch(geoUrl);
            const geoData = await geoRes.json();
            if (!geoData.results) throw new Error("Город не найден");

            const { latitude, longitude, name, country: countryName } = geoData.results[0];
            const weatherRes = await fetch(
                `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,wind_speed_10m,relative_humidity_2m&timezone=auto`
            );
            const data = await weatherRes.json();

            setWeather({
                city: name,
                country: countryName,
                temp: data.current.temperature_2m,
                wind: data.current.wind_speed_10m,
                humidity: data.current.relative_humidity_2m,
            });
        } catch (e) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    }


    async function getCitiesByCountry() {
        if (!country) {
            setError("Выберите страну для сортировки");
            return;
        }

        setError("");
        setLoading(true);
        setWeather(null);
        setCitiesByCountry([]);

        try {
            const cityList = countryCities[country];
            let citiesToUse = [];

            if (cityList) {
                citiesToUse = cityList;
            } else {
                const geoRes = await fetch(
                    `https://geocoding-api.open-meteo.com/v1/search?country_code=${country}&count=6&language=ru`
                );
                const geoData = await geoRes.json();
                if (geoData.results) {
                    citiesToUse = geoData.results.map((r) => r.name);
                } else {
                    throw new Error("Нет данных по этой стране");
                }
            }

            const citiesWeather = await Promise.all(
                citiesToUse.map(async (name) => {
                    try {
                        const geo = await fetch(
                            `https://geocoding-api.open-meteo.com/v1/search?name=${name}&count=1`
                        );
                        const g = await geo.json();
                        if (!g.results) return null;
                        const { latitude, longitude, country } = g.results[0];
                        const wRes = await fetch(
                            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,wind_speed_10m,relative_humidity_2m&timezone=auto`
                        );
                        const w = await wRes.json();
                        return {
                            city: name,
                            country,
                            temp: w.current.temperature_2m,
                            wind: w.current.wind_speed_10m,
                            humidity: w.current.relative_humidity_2m,
                        };
                    } catch {
                        return null;
                    }
                })
            );

            setCitiesByCountry(citiesWeather.filter(Boolean));
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }


    useEffect(() => {
        async function loadRandom() {
            const cities = [
                "London", "Paris", "Tokyo", "New York", "Rome",
                "Berlin", "Moscow", "Beijing", "Seoul", "Dubai",
                "Toronto", "Madrid", "Sydney", "Delhi", "Istanbul",
                "Cairo", "Bangkok", "Singapore", "Los Angeles", "Chicago"
            ];
            const promises = cities.map(async (c) => {
                try {
                    const geo = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${c}&count=1`);
                    const g = await geo.json();
                    if (!g.results) return null;
                    const { latitude, longitude, name, country } = g.results[0];
                    const wRes = await fetch(
                        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,wind_speed_10m,relative_humidity_2m&timezone=auto`
                    );
                    const w = await wRes.json();
                    return {
                        city: name,
                        country,
                        temp: w.current.temperature_2m,
                        wind: w.current.wind_speed_10m,
                        humidity: w.current.relative_humidity_2m,
                    };
                } catch {
                    return null;
                }
            });

            const results = await Promise.all(promises);
            setRandomCities(results.filter(Boolean));
        }

        loadRandom();
    }, []);

    return (
        <div className="container">
            <h1>🌤 Weather App</h1>

            {}
            <SearchBar
                city={city}
                onCityChange={setCity}
                onSearch={() => getWeather(city)}
                onCountryChange={setCountry}
                onSort={getCitiesByCountry}
            />

            {loading && <p>Загрузка...</p>}
            <ErrorMessage text={error} />

            {}
            {!loading && weather && <WeatherCard weather={weather} />}

            {}
            {country && citiesByCountry.length > 0 && (
                <>
                    <h2>Погода в выбранной стране</h2>
                    <div className="grid">
                        {citiesByCountry.map((c) => (
                            <WeatherCard key={c.city} weather={c} />
                        ))}
                    </div>
                </>
            )}

            {}
            <h2>Погода по всему миру</h2>
            <div className="grid">
                {randomCities.map((c) => (
                    <WeatherCard key={c.city} weather={c} />
                ))}
            </div>
        </div>
    );
}
