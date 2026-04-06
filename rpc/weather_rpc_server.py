from xmlrpc.server import SimpleXMLRPCServer
import requests
import datetime

API_KEY = "748bf75db2b28cb894ab4587bddd82a8"
BASE_URL = "https://api.openweathermap.org/data/2.5/weather"

STATIONS = {
    "ST-MUM-01": {"name": "Mumbai",    "city": "Mumbai,IN"},
    "ST-DEL-02": {"name": "Delhi",     "city": "Delhi,IN"},
    "ST-CHN-03": {"name": "Chennai",   "city": "Chennai,IN"},
    "ST-BLR-04": {"name": "Bangalore", "city": "Bangalore,IN"},
    "ST-KOL-05": {"name": "Kolkata",   "city": "Kolkata,IN"},
}

def validate_station(station_id):
    if station_id not in STATIONS:
        raise Exception(f"Station '{station_id}' not found.")

def fetch_live_data(station_id):
    """
    Fetches live weather data from OpenWeatherMap API.
    Called fresh on every RPC invocation — no caching, no hardcoding.
    """
    city = STATIONS[station_id]["city"]
    params = {
        "q":     city,
        "appid": API_KEY,
        "units": "metric"   # Celsius
    }

    try:
        response = requests.get(BASE_URL, params=params, timeout=5)
        response.raise_for_status()
        data = response.json()

        return {
            "temperature": round(data["main"]["temp"], 2),
            "humidity":    round(data["main"]["humidity"], 2),
            "pressure":    round(data["main"]["pressure"], 2),
            "wind_speed":  round(data["wind"]["speed"] * 3.6, 2),  # m/s → km/h
            "rainfall":    round(data.get("rain", {}).get("1h", 0.0), 2),
        }

    except requests.exceptions.ConnectionError:
        raise Exception(f"Network error — could not reach OpenWeatherMap API.")
    except requests.exceptions.Timeout:
        raise Exception(f"Request timed out for station {station_id}.")
    except requests.exceptions.HTTPError as e:
        raise Exception(f"API error: {e}")


# --- Remote Procedures ---

def getTemperature(station_id):
    validate_station(station_id)
    data = fetch_live_data(station_id)
    print(f"  [RPC] getTemperature({station_id}) → {data['temperature']}°C")
    return data["temperature"]

def getHumidity(station_id):
    validate_station(station_id)
    data = fetch_live_data(station_id)
    print(f"  [RPC] getHumidity({station_id}) → {data['humidity']}%")
    return data["humidity"]

def getWindSpeed(station_id):
    validate_station(station_id)
    data = fetch_live_data(station_id)
    print(f"  [RPC] getWindSpeed({station_id}) → {data['wind_speed']} km/h")
    return data["wind_speed"]

def getRainfall(station_id):
    validate_station(station_id)
    data = fetch_live_data(station_id)
    print(f"  [RPC] getRainfall({station_id}) → {data['rainfall']} mm/hr")
    return data["rainfall"]

def getPressure(station_id):
    validate_station(station_id)
    data = fetch_live_data(station_id)
    print(f"  [RPC] getPressure({station_id}) → {data['pressure']} hPa")
    return data["pressure"]

def getWeatherReport(station_id):
    validate_station(station_id)
    data = fetch_live_data(station_id)
    report = {
        "station_id":  station_id,
        "name":        STATIONS[station_id]["name"],
        "temperature": data["temperature"],
        "humidity":    data["humidity"],
        "wind_speed":  data["wind_speed"],
        "rainfall":    data["rainfall"],
        "pressure":    data["pressure"],
        "timestamp":   datetime.datetime.now().isoformat()
    }
    print(f"  [RPC] getWeatherReport({station_id}) → full report dispatched")
    return report

def listStations():
    return list(STATIONS.keys())


# --- Start Server ---

server = SimpleXMLRPCServer(("localhost", 8080), logRequests=False)
server.register_introspection_functions()

server.register_function(getTemperature,   "weather.getTemperature")
server.register_function(getHumidity,      "weather.getHumidity")
server.register_function(getWindSpeed,     "weather.getWindSpeed")
server.register_function(getRainfall,      "weather.getRainfall")
server.register_function(getPressure,      "weather.getPressure")
server.register_function(getWeatherReport, "weather.getWeatherReport")
server.register_function(listStations,     "weather.listStations")

print("=" * 50)
print("  WeatherNet XML-RPC Server  [LIVE DATA MODE]")
print("  Listening on  : http://localhost:8080")
print("  Data source   : OpenWeatherMap API (live)")
print("  Protocol      : XML-RPC over HTTP")
print("  Semantics     : At-most-once (stateless)")
print("=" * 50)
print()

server.serve_forever()