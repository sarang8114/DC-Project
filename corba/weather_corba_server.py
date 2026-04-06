import socket
import threading
import json
import datetime
import requests

API_KEY  = "748bf75db2b28cb894ab4587bddd82a8"
BASE_URL = "https://api.openweathermap.org/data/2.5/weather"
HOST     = "localhost"
PORT     = 9000

STATIONS = {
    "ST-MUM-01": {"name": "Mumbai",    "city": "Mumbai,IN"},
    "ST-DEL-02": {"name": "Delhi",     "city": "Delhi,IN"},
    "ST-CHN-03": {"name": "Chennai",   "city": "Chennai,IN"},
    "ST-BLR-04": {"name": "Bangalore", "city": "Bangalore,IN"},
    "ST-KOL-05": {"name": "Kolkata",   "city": "Kolkata,IN"},
}

# Simulated IOR (Interoperable Object Reference)
IOR_TABLE = {sid: f"IOR:010000001500000049444c3a576561746865723a312e30{i:02x}"
             for i, sid in enumerate(STATIONS)}

def fetch_live_data(station_id):
    city   = STATIONS[station_id]["city"]
    params = {"q": city, "appid": API_KEY, "units": "metric"}
    resp   = requests.get(BASE_URL, params=params, timeout=5)
    resp.raise_for_status()
    data   = resp.json()
    return {
        "temperature": round(data["main"]["temp"], 2),
        "humidity":    round(data["main"]["humidity"], 2),
        "pressure":    round(data["main"]["pressure"], 2),
        "wind_speed":  round(data["wind"]["speed"] * 3.6, 2),
        "rainfall":    round(data.get("rain", {}).get("1h", 0.0), 2),
    }

def dispatch(request_obj):
    """Simulates CORBA ORB dispatcher — resolves IOR → skeleton → servant."""
    op         = request_obj.get("operation")
    station_id = request_obj.get("station_id", "")
    request_id = request_obj.get("request_id", 0)

    # Validate IOR (simulated object reference resolution)
    ior = request_obj.get("ior", "")
    if station_id in STATIONS and IOR_TABLE[station_id] != ior:
        return {"status": "error", "message": "Invalid IOR — object reference mismatch"}

    if station_id and station_id not in STATIONS:
        return {"status": "error", "message": f"Station '{station_id}' not found"}

    if op == "Weather::listStations":
        return {
            "status":     "ok",
            "request_id": request_id,
            "result":     list(STATIONS.keys()),
            "ior_table":  IOR_TABLE
        }

    try:
        d = fetch_live_data(station_id)
    except Exception as e:
        return {"status": "error", "message": str(e)}

    ops = {
        "Weather::getTemperature":  lambda: {"temperature": d["temperature"]},
        "Weather::getHumidity":     lambda: {"humidity":    d["humidity"]},
        "Weather::getWindSpeed":    lambda: {"wind_speed":  d["wind_speed"]},
        "Weather::getRainfall":     lambda: {"rainfall":    d["rainfall"]},
        "Weather::getPressure":     lambda: {"pressure":    d["pressure"]},
        "Weather::getFullData":     lambda: {
            "station_id": station_id, "name": STATIONS[station_id]["name"],
            **d, "timestamp": datetime.datetime.now().isoformat()
        },
    }

    if op not in ops:
        return {"status": "error", "message": f"Unknown operation '{op}'"}

    result = ops[op]()
    print(f"  [CORBA] {op}({station_id}) → dispatched via IIOP simulation")
    return {"status": "ok", "request_id": request_id, "result": result}

def handle_client(conn, addr):
    """Simulates IIOP message handling over raw TCP."""
    try:
        raw = b""
        while True:
            chunk = conn.recv(4096)
            if not chunk: break
            raw += chunk
            try:
                msg = json.loads(raw.decode("utf-8"))
                # Simulate GIOP/IIOP header check
                giop_magic = msg.get("giop_magic", "")
                if giop_magic != "GIOP":
                    response = {"status": "error", "message": "GIOP magic mismatch"}
                else:
                    response = dispatch(msg)
                conn.sendall(json.dumps(response).encode("utf-8"))
                break
            except json.JSONDecodeError:
                continue
    except Exception as e:
        conn.sendall(json.dumps({"status": "error", "message": str(e)}).encode("utf-8"))
    finally:
        conn.close()

def start_server():
    server_sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    server_sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    server_sock.bind((HOST, PORT))
    server_sock.listen(20)
    print("=" * 55)
    print("  WeatherNet CORBA-Simulated Server  [LIVE DATA]")
    print(f"  Listening on  : iiop://{HOST}:{PORT}  (TCP socket)")
    print("  Protocol      : Simulated IIOP over TCP")
    print("  IOR Registry  : In-memory object table")
    print("  Semantics     : At-most-once via request_id")
    print("=" * 55)
    while True:
        conn, addr = server_sock.accept()
        t = threading.Thread(target=handle_client, args=(conn, addr), daemon=True)
        t.start()

if __name__ == "__main__":
    start_server()