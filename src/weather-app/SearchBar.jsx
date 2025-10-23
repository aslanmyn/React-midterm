import React from "react";

export default function SearchBar({ city, onCityChange, onSearch, onCountryChange, onSort }) {
    return (
        <div className="search-bar">
            <input
                type="text"
                value={city}
                onChange={(e) => onCityChange(e.target.value)}
                placeholder="Введите город..."
            />
            <select onChange={(e) => onCountryChange(e.target.value)}>
                <option value="">Выберите страну</option>
                <option value="KZ">Казахстан</option>
                <option value="GB">Великобритания</option>
                <option value="JP">Япония</option>
                <option value="US">США</option>
                <option value="CA">Канада</option>
                <option value="DE">Германия</option>
            </select>

            <button onClick={onSearch}>Поиск</button>
            <button onClick={onSort} style={{ background: "#8250df" }}>
                Сортировка
            </button>
        </div>
    );
}
