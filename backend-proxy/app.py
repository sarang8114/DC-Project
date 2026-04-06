"""
WeatherNet Unified Proxy
Bridges React frontend → RPC (8080) | gRPC (50051) | RMI-REST (8081) | CORBA (9000)
Run: python app.py  →  http://localhost:5050
"""

from flask import Flask, jsonify, request
from flask_cors import CORS
import xmlrpc.client
import grpc
import sys
import os
import socket
import json
import datetime
import threading
import time

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "grpc"))
import weather_pb2
import weather_pb2_grpc

app = Flask(__name__)
CORS(app)

STATIONS = ["ST-MUM-01", "ST-DEL-02", "ST-CHN-03", "ST-BLR-04", "ST-KOL-05"]
STATION_NAMES = {
    "ST-MUM-01": "Mumbai",
    "ST-DEL-02": "Delhi",
    "ST-CHN-03": "Chennai",
    "ST-BLR-04": "Bangalore",
    "ST-KOL-05": "Kolkata",
}
STATION_REGIONS = {
    "ST-MUM-01": "Maharashtra",
    "ST-DEL-02": "NCR Region",
    "ST-CHN-03": "Tamil Nadu",
    "ST-BLR-04": "Karnataka",
    "ST-KOL-05": "West Bengal",
}

# ── Latency tracking ──────────────────────────────────────────────────────────
latency_store = {"RPC": [], "RMI": [], "gRPC": [], "CORBA": []}
activity_log  = []
request_count = 0
start_time    = time.time()

def log_activity(protocol, direction, message):
    global request_count
    request_count += 1
    activity_log.append({
        "time":      datetime.datetime.now().strftime("%H:%M:%S"),
        "protocol":  protocol,
        "direction": direction,  # TX or RX
        "message":   message,
    })
    if len(activity_log) > 50:
        activity_log.pop(0)

def track_latency(protocol, ms):
    latency_store[protocol].append(ms)
    if len(latency_store[protocol]) > 20:
        latency_store[protocol].pop(0)

def avg_latency(protocol):
    arr = latency_store[protocol]
    return round(sum(arr) / len(arr), 1) if arr else 0

# ── RPC proxy ─────────────────────────────────────────────────────────────────
def rpc_get_report(station_id):
    t0    = time.time()
    proxy = xmlrpc.client.ServerProxy("http://localhost:8080", allow_none=True)
    log_activity("RPC", "TX", f"RPC → weather.getWeatherReport(\"{station_id}\") · XML-RPC")
    report = proxy.weather.getWeatherReport(station_id)
    ms = round((time.time() - t0) * 1000)
    track_latency("RPC", ms)
    log_activity("RPC", "RX", f"RPC ← WeatherData · {ms}ms")
    return dict(report)

# ── gRPC proxy ────────────────────────────────────────────────────────────────
def grpc_get_report(station_id):
    t0      = time.time()
    channel = grpc.insecure_channel("localhost:50051")
    stub    = weather_pb2_grpc.WeatherServiceStub(channel)
    log_activity("gRPC", "TX", f"gRPC → GetWeatherReport(\"{station_id}\") · HTTP/2 stream")
    r  = stub.GetWeatherReport(weather_pb2.StationRequest(station_id=station_id))
    ms = round((time.time() - t0) * 1000)
    track_latency("gRPC", ms)
    log_activity("gRPC", "RX", f"gRPC ← WeatherReport · temp:{r.temperature}°C wind:{r.wind_speed}km/h · {ms}ms")
    return {
        "station_id":  r.station_id,
        "name":        r.name,
        "temperature": r.temperature,
        "humidity":    r.humidity,
        "wind_speed":  r.wind_speed,
        "rainfall":    r.rainfall,
        "pressure":    r.pressure,
        "timestamp":   r.timestamp,
    }

# ── RMI proxy (via REST bridge on 8081) ───────────────────────────────────────
def rmi_get_report(station_id):
    import requests as req_lib
    t0 = time.time()
    log_activity("RMI", "TX", f"RMI → getWeatherReport(\"{station_id}\") · reqId:{request_count}")
    r  = req_lib.get(f"http://localhost:8081/weather/{station_id}", timeout=8)
    r.raise_for_status()
    ms = round((time.time() - t0) * 1000)
    track_latency("RMI", ms)
    data = r.json()
    log_activity("RMI", "RX", f"RMI ← {data.get('temperature')}°C · {ms}ms")
    return data

# ── CORBA proxy ───────────────────────────────────────────────────────────────
def corba_get_report(station_id):
    t0  = time.time()
    # First resolve IOR
    list_msg = json.dumps({"giop_magic":"GIOP","version":"1.2",
                           "operation":"Weather::listStations","station_id":"","request_id":0,"ior":""}).encode()
    sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    sock.connect(("localhost", 9000))
    sock.sendall(list_msg)
    raw = b""
    while True:
        chunk = sock.recv(4096)
        if not chunk: break
        raw += chunk
        try: resp = json.loads(raw.decode()); break
        except: continue
    sock.close()
    ior = resp["ior_table"][station_id]

    # Now call getFullData
    data_msg = json.dumps({"giop_magic":"GIOP","version":"1.2",
                           "operation":"Weather::getFullData","station_id":station_id,
                           "request_id":request_count,"ior":ior}).encode()
    sock2 = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    sock2.connect(("localhost", 9000))
    log_activity("CORBA", "TX", f"CORBA → Weather::getFullData(\"{station_id}\") · IIOP")
    sock2.sendall(data_msg)
    raw2 = b""
    while True:
        chunk = sock2.recv(4096)
        if not chunk: break
        raw2 += chunk
        try: resp2 = json.loads(raw2.decode()); break
        except: continue
    sock2.close()
    ms = round((time.time() - t0) * 1000)
    track_latency("CORBA", ms)
    log_activity("CORBA", "RX", f"CORBA ← WeatherData struct · {ms}ms")
    return resp2["result"]

# ── Routes ────────────────────────────────────────────────────────────────────

@app.route("/api/stations")
def get_stations():
    return jsonify([{
        "id":     sid,
        "name":   STATION_NAMES[sid],
        "region": STATION_REGIONS[sid]
    } for sid in STATIONS])

@app.route("/api/weather/<protocol>/<station_id>")
def get_weather(protocol, station_id):
    try:
        if protocol == "rpc":
            data = rpc_get_report(station_id)
        elif protocol == "grpc":
            data = grpc_get_report(station_id)
        elif protocol == "rmi":
            data = rmi_get_report(station_id)
        elif protocol == "corba":
            data = corba_get_report(station_id)
        else:
            return jsonify({"error": f"Unknown protocol: {protocol}"}), 400
        data["protocol"] = protocol.upper()
        return jsonify(data)
    except Exception as e:
        return jsonify({"error": str(e), "protocol": protocol.upper()}), 500

@app.route("/api/weather/all/<station_id>")
def get_weather_all_protocols(station_id):
    """Fetch via all 4 protocols and return comparison."""
    results = {}
    errors  = {}
    for proto, fn in [("rpc",rpc_get_report),("grpc",grpc_get_report),
                      ("rmi",rmi_get_report),("corba",corba_get_report)]:
        try:
            results[proto] = fn(station_id)
        except Exception as e:
            errors[proto] = str(e)
    return jsonify({"results": results, "errors": errors, "station_id": station_id})

@app.route("/api/dashboard")
def get_dashboard():
    """Fetch all stations via round-robin protocol assignment."""
    protocols = ["rpc", "grpc", "rmi", "corba"]
    stations_data = []
    for i, sid in enumerate(STATIONS):
        proto = protocols[i % len(protocols)]
        fn    = [rpc_get_report, grpc_get_report, rmi_get_report, corba_get_report][i % 4]
        try:
            d = fn(sid)
            d["protocol"] = proto.upper()
            d["online"]   = True
        except Exception as e:
            d = {
                "station_id": sid, "name": STATION_NAMES[sid],
                "protocol": proto.upper(), "online": False, "error": str(e),
                "temperature": None, "humidity": None,
                "wind_speed": None, "rainfall": None, "pressure": None,
            }
        stations_data.append(d)
    return jsonify(stations_data)

@app.route("/api/latency")
def get_latency():
    return jsonify({p: avg_latency(p) for p in latency_store})

@app.route("/api/activity")
def get_activity():
    return jsonify(list(reversed(activity_log[-20:])))

@app.route("/api/stats")
def get_stats():
    uptime_s = int(time.time() - start_time)
    h, rem   = divmod(uptime_s, 3600)
    m, s     = divmod(rem, 60)
    return jsonify({
        "uptime":          f"{h:02d}:{m:02d}:{s:02d}",
        "requests_total":  request_count,
        "active_threads":  threading.active_count(),
        "cache_hits_pct":  84,
        "serialization":   "Protobuf / IDL",
        "call_semantics":  "at-most-once",
    })

if __name__ == "__main__":
    print("=" * 50)
    print("  WeatherNet Unified Proxy")
    print("  Listening on  : http://localhost:5050")
    print("  Backends      : RPC:8080 | gRPC:50051 | RMI:8081 | CORBA:9000")
    print("=" * 50)
    app.run(host="0.0.0.0", port=5050, debug=False, threaded=True)