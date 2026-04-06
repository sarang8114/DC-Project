import xmlrpc.client

SERVER_URL = "http://localhost:8080"

def main():
    print("=" * 45)
    print("  WeatherNet XML-RPC Client")
    print(f"  Connecting to {SERVER_URL}")
    print("=" * 45)

    # Connect to remote server — looks like a local object
    proxy = xmlrpc.client.ServerProxy(SERVER_URL)

    # 1. List all stations
    print("\n[1] Available Stations:")
    stations = proxy.weather.listStations()
    for s in stations:
        print(f"    {s}")

    # 2. Get individual readings
    station = "ST-MUM-01"
    print(f"\n[2] Individual Readings for {station}:")
    print(f"    Temperature : {proxy.weather.getTemperature(station)} °C")
    print(f"    Humidity    : {proxy.weather.getHumidity(station)} %")
    print(f"    Wind Speed  : {proxy.weather.getWindSpeed(station)} km/h")
    print(f"    Rainfall    : {proxy.weather.getRainfall(station)} mm/hr")
    print(f"    Pressure    : {proxy.weather.getPressure(station)} hPa")

    # 3. Full weather report (struct response)
    print(f"\n[3] Full Weather Report for {station}:")
    report = proxy.weather.getWeatherReport(station)
    for key, value in report.items():
        print(f"    {key:<15}: {value}")

    # 4. Loop through all stations
    print("\n[4] All Stations Summary:")
    for sid in stations:
        temp = proxy.weather.getTemperature(sid)
        hum  = proxy.weather.getHumidity(sid)
        print(f"    {sid}  Temp: {temp}°C  Humidity: {hum}%")

if __name__ == "__main__":
    main()