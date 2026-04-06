import grpc
from concurrent import futures
import time
import datetime
import requests

import weather_pb2
import weather_pb2_grpc

API_KEY  = "748bf75db2b28cb894ab4587bddd82a8"
BASE_URL = "https://api.openweathermap.org/data/2.5/weather"

STATIONS = {
    "ST-MUM-01": {"name": "Mumbai",    "city": "Mumbai,IN"},
    "ST-DEL-02": {"name": "Delhi",     "city": "Delhi,IN"},
    "ST-CHN-03": {"name": "Chennai",   "city": "Chennai,IN"},
    "ST-BLR-04": {"name": "Bangalore", "city": "Bangalore,IN"},
    "ST-KOL-05": {"name": "Kolkata",   "city": "Kolkata,IN"},
}

def fetch_live_data(station_id):
    city = STATIONS[station_id]["city"]
    params = {"q": city, "appid": API_KEY, "units": "metric"}
    response = requests.get(BASE_URL, params=params, timeout=5)
    response.raise_for_status()
    data = response.json()
    return {
        "temperature": round(data["main"]["temp"], 2),
        "humidity":    round(data["main"]["humidity"], 2),
        "pressure":    round(data["main"]["pressure"], 2),
        "wind_speed":  round(data["wind"]["speed"] * 3.6, 2),
        "rainfall":    round(data.get("rain", {}).get("1h", 0.0), 2),
    }

class WeatherServiceServicer(weather_pb2_grpc.WeatherServiceServicer):

    def _validate(self, station_id, context):
        if station_id not in STATIONS:
            context.set_code(grpc.StatusCode.NOT_FOUND)
            context.set_details(f"Station '{station_id}' not found.")
            return False
        return True

    def GetTemperature(self, request, context):
        if not self._validate(request.station_id, context): return weather_pb2.TemperatureResponse()
        d = fetch_live_data(request.station_id)
        print(f"  [gRPC] GetTemperature({request.station_id}) → {d['temperature']}°C")
        return weather_pb2.TemperatureResponse(station_id=request.station_id, temperature=d["temperature"], unit="Celsius")

    def GetHumidity(self, request, context):
        if not self._validate(request.station_id, context): return weather_pb2.HumidityResponse()
        d = fetch_live_data(request.station_id)
        print(f"  [gRPC] GetHumidity({request.station_id}) → {d['humidity']}%")
        return weather_pb2.HumidityResponse(station_id=request.station_id, humidity=d["humidity"])

    def GetWindSpeed(self, request, context):
        if not self._validate(request.station_id, context): return weather_pb2.WindSpeedResponse()
        d = fetch_live_data(request.station_id)
        return weather_pb2.WindSpeedResponse(station_id=request.station_id, wind_speed=d["wind_speed"])

    def GetRainfall(self, request, context):
        if not self._validate(request.station_id, context): return weather_pb2.RainfallResponse()
        d = fetch_live_data(request.station_id)
        return weather_pb2.RainfallResponse(station_id=request.station_id, rainfall=d["rainfall"])

    def GetPressure(self, request, context):
        if not self._validate(request.station_id, context): return weather_pb2.PressureResponse()
        d = fetch_live_data(request.station_id)
        return weather_pb2.PressureResponse(station_id=request.station_id, pressure=d["pressure"])

    def GetWeatherReport(self, request, context):
        if not self._validate(request.station_id, context): return weather_pb2.WeatherReport()
        d = fetch_live_data(request.station_id)
        print(f"  [gRPC] GetWeatherReport({request.station_id}) → dispatched")
        return weather_pb2.WeatherReport(
            station_id=request.station_id,
            name=STATIONS[request.station_id]["name"],
            temperature=d["temperature"], humidity=d["humidity"],
            wind_speed=d["wind_speed"],   rainfall=d["rainfall"],
            pressure=d["pressure"],
            timestamp=datetime.datetime.now().isoformat()
        )

    def ListStations(self, request, context):
        return weather_pb2.StationList(station_ids=list(STATIONS.keys()))

    def StreamWeather(self, request, context):
        if not self._validate(request.station_id, context): return
        for _ in range(10):
            d = fetch_live_data(request.station_id)
            yield weather_pb2.WeatherReport(
                station_id=request.station_id,
                name=STATIONS[request.station_id]["name"],
                temperature=d["temperature"], humidity=d["humidity"],
                wind_speed=d["wind_speed"],   rainfall=d["rainfall"],
                pressure=d["pressure"],
                timestamp=datetime.datetime.now().isoformat()
            )
            time.sleep(5)

def serve():
    server = grpc.server(futures.ThreadPoolExecutor(max_workers=10))
    weather_pb2_grpc.add_WeatherServiceServicer_to_server(WeatherServiceServicer(), server)
    server.add_insecure_port("[::]:50051")
    server.start()
    print("=" * 50)
    print("  WeatherNet gRPC Server  [LIVE DATA MODE]")
    print("  Listening on  : grpc://localhost:50051")
    print("  Data source   : OpenWeatherMap API (live)")
    print("  Protocol      : HTTP/2 + Protobuf")
    print("=" * 50)
    server.wait_for_termination()

if __name__ == "__main__":
    serve()