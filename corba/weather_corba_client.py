import socket
import json

HOST = "localhost"
PORT = 9000

STATIONS = {
    "ST-MUM-01": "Mumbai",
    "ST-DEL-02": "Delhi",
    "ST-CHN-03": "Chennai",
    "ST-BLR-04": "Bangalore",
    "ST-KOL-05": "Kolkata",
}

def corba_invoke(operation, station_id="", request_id=1, ior=""):
    """Simulates a CORBA client stub sending a GIOP/IIOP request."""
    msg = {
        "giop_magic":  "GIOP",
        "version":     "1.2",
        "operation":   operation,
        "station_id":  station_id,
        "request_id":  request_id,
        "ior":         ior,
    }
    sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    sock.connect((HOST, PORT))
    sock.sendall(json.dumps(msg).encode("utf-8"))
    raw = b""
    while True:
        chunk = sock.recv(4096)
        if not chunk: break
        raw += chunk
        try:
            return json.loads(raw.decode("utf-8"))
        except json.JSONDecodeError:
            continue
    sock.close()

def main():
    print("=" * 50)
    print("  WeatherNet CORBA Client (Simulated IIOP)")
    print("=" * 50)

    # 1. List stations and get IORs
    resp = corba_invoke("Weather::listStations", request_id=1)
    stations = resp["result"]
    ior_table = resp["ior_table"]
    print(f"\n[1] Stations: {stations}")

    # 2. Use IOR to invoke on a specific object
    sid = "ST-MUM-01"
    ior = ior_table[sid]
    print(f"\n[2] Resolving IOR for {sid}: {ior[:40]}...")

    resp = corba_invoke("Weather::getFullData", station_id=sid, request_id=2, ior=ior)
    data = resp["result"]
    print(f"\n[3] Full Data for {sid}:")
    for k, v in data.items():
        print(f"    {k:<15}: {v}")

    # 3. Individual calls
    for op, label in [
        ("Weather::getTemperature", "Temperature"),
        ("Weather::getHumidity",    "Humidity"),
        ("Weather::getWindSpeed",   "Wind Speed"),
    ]:
        r = corba_invoke(op, station_id=sid, request_id=3, ior=ior)
        print(f"    {label:<15}: {list(r['result'].values())[0]}")

if __name__ == "__main__":
    main()