"""
Thin Flask bridge: GET /weather/<station_id>  →  Java RMI (via subprocess call or socket)
Since calling Java RMI from Python directly is non-trivial, this bridge
calls WeatherClient.java as a subprocess and parses output.

Run after starting WeatherServer: python rmi_rest_bridge.py
"""
from flask import Flask, jsonify
from flask_cors import CORS
import subprocess, re, datetime, os

app   = Flask(__name__)
CORS(app)

STATION_NAMES = {
    "ST-MUM-01": "Mumbai",   "ST-DEL-02": "Delhi",
    "ST-CHN-03": "Chennai",  "ST-BLR-04": "Bangalore",
    "ST-KOL-05": "Kolkata",
}

RMI_DIR = os.path.join(os.path.dirname(__file__))

@app.route("/weather/<station_id>")
def get_weather(station_id):
    if station_id not in STATION_NAMES:
        return jsonify({"error": "Station not found"}), 404
    try:
        # Call the Java RMI client for this station
        result = subprocess.run(
            ["java", "-cp", f"{RMI_DIR}:{RMI_DIR}/json-20231013.jar", "WeatherClientSingle", station_id],
            capture_output=True, text=True, timeout=15, cwd=RMI_DIR
        )
        output = result.stdout
        # Parse key:value lines
        data = {}
        for line in output.splitlines():
            if ":" in line:
                k, _, v = line.partition(":")
                data[k.strip()] = v.strip()

        return jsonify({
            "station_id":  station_id,
            "name":        STATION_NAMES[station_id],
            "temperature": float(data.get("temperature", 0)),
            "humidity":    float(data.get("humidity", 0)),
            "wind_speed":  float(data.get("wind_speed", 0)),
            "rainfall":    float(data.get("rainfall", 0)),
            "pressure":    float(data.get("pressure", 0)),
            "timestamp":   data.get("timestamp", datetime.datetime.now().isoformat()),
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    print("RMI REST Bridge listening on :8081")
    app.run(port=8081, threaded=True)