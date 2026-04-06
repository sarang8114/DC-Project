import grpc
import weather_pb2
import weather_pb2_grpc

def main():
    channel = grpc.insecure_channel("localhost:50051")
    stub    = weather_pb2_grpc.WeatherServiceStub(channel)

    print("=" * 45)
    print("  WeatherNet gRPC Client")
    print("=" * 45)

    stations = stub.ListStations(weather_pb2.Empty()).station_ids
    print(f"\n[1] Stations: {stations}")

    sid = "ST-MUM-01"
    req = weather_pb2.StationRequest(station_id=sid)

    print(f"\n[2] Report for {sid}:")
    r = stub.GetWeatherReport(req)
    print(f"    Temp    : {r.temperature}°C")
    print(f"    Humidity: {r.humidity}%")
    print(f"    Wind    : {r.wind_speed} km/h")
    print(f"    Rainfall: {r.rainfall} mm/hr")
    print(f"    Pressure: {r.pressure} hPa")
    print(f"    Time    : {r.timestamp}")

if __name__ == "__main__":
    main()