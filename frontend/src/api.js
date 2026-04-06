import axios from 'axios';

const BASE = '/api';

export const fetchDashboard    = ()         => axios.get(`${BASE}/dashboard`).then(r => r.data);
export const fetchStations     = ()         => axios.get(`${BASE}/stations`).then(r => r.data);
export const fetchWeather      = (proto, id)=> axios.get(`${BASE}/weather/${proto}/${id}`).then(r => r.data);
export const fetchWeatherAll   = (id)       => axios.get(`${BASE}/weather/all/${id}`).then(r => r.data);
export const fetchLatency      = ()         => axios.get(`${BASE}/latency`).then(r => r.data);
export const fetchActivity     = ()         => axios.get(`${BASE}/activity`).then(r => r.data);
export const fetchStats        = ()         => axios.get(`${BASE}/stats`).then(r => r.data);