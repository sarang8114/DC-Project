import java.rmi.RemoteException;
import java.rmi.server.UnicastRemoteObject;
import java.net.HttpURLConnection;
import java.net.URL;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.time.LocalDateTime;
import java.util.*;
import org.json.JSONObject;

public class WeatherServiceImpl extends UnicastRemoteObject implements IWeatherService {

    private static final String API_KEY  = "748bf75db2b28cb894ab4587bddd82a8";
    private static final String BASE_URL = "https://api.openweathermap.org/data/2.5/weather";

    private static final Map<String, String[]> STATIONS = new LinkedHashMap<>();
    static {
        STATIONS.put("ST-MUM-01", new String[]{"Mumbai",    "Mumbai,IN"});
        STATIONS.put("ST-DEL-02", new String[]{"Delhi",     "Delhi,IN"});
        STATIONS.put("ST-CHN-03", new String[]{"Chennai",   "Chennai,IN"});
        STATIONS.put("ST-BLR-04", new String[]{"Bangalore", "Bangalore,IN"});
        STATIONS.put("ST-KOL-05", new String[]{"Kolkata",   "Kolkata,IN"});
    }

    protected WeatherServiceImpl() throws RemoteException { super(); }

    private JSONObject fetchLiveData(String stationId) throws RemoteException {
        if (!STATIONS.containsKey(stationId))
            throw new RemoteException("Station not found: " + stationId);
        try {
            String city = STATIONS.get(stationId)[1];
            String urlStr = BASE_URL + "?q=" + city + "&appid=" + API_KEY + "&units=metric";
            URL url = new URL(urlStr);
            HttpURLConnection conn = (HttpURLConnection) url.openConnection();
            conn.setConnectTimeout(5000);
            conn.setReadTimeout(5000);
            BufferedReader in = new BufferedReader(new InputStreamReader(conn.getInputStream()));
            StringBuilder sb = new StringBuilder();
            String line;
            while ((line = in.readLine()) != null) sb.append(line);
            in.close();
            return new JSONObject(sb.toString());
        } catch (Exception e) {
            throw new RemoteException("API fetch error: " + e.getMessage());
        }
    }

    @Override
    public double getTemperature(String stationId) throws RemoteException {
        JSONObject d = fetchLiveData(stationId);
        double val = Math.round(d.getJSONObject("main").getDouble("temp") * 100.0) / 100.0;
        System.out.println("  [RMI] getTemperature(" + stationId + ") → " + val + "°C");
        return val;
    }

    @Override
    public double getHumidity(String stationId) throws RemoteException {
        JSONObject d = fetchLiveData(stationId);
        return d.getJSONObject("main").getDouble("humidity");
    }

    @Override
    public double getWindSpeed(String stationId) throws RemoteException {
        JSONObject d = fetchLiveData(stationId);
        return Math.round(d.getJSONObject("wind").getDouble("speed") * 3.6 * 100.0) / 100.0;
    }

    @Override
    public double getRainfall(String stationId) throws RemoteException {
        JSONObject d = fetchLiveData(stationId);
        double rain = 0.0;
        if (d.has("rain") && d.getJSONObject("rain").has("1h"))
            rain = d.getJSONObject("rain").getDouble("1h");
        return rain;
    }

    @Override
    public double getPressure(String stationId) throws RemoteException {
        JSONObject d = fetchLiveData(stationId);
        return d.getJSONObject("main").getDouble("pressure");
    }

    @Override
    public Map<String, Object> getWeatherReport(String stationId) throws RemoteException {
        JSONObject d = fetchLiveData(stationId);
        Map<String, Object> report = new LinkedHashMap<>();
        report.put("station_id",  stationId);
        report.put("name",        STATIONS.get(stationId)[0]);
        report.put("temperature", Math.round(d.getJSONObject("main").getDouble("temp") * 100.0) / 100.0);
        report.put("humidity",    d.getJSONObject("main").getDouble("humidity"));
        report.put("wind_speed",  Math.round(d.getJSONObject("wind").getDouble("speed") * 3.6 * 100.0) / 100.0);
        double rain = 0.0;
        if (d.has("rain") && d.getJSONObject("rain").has("1h"))
            rain = d.getJSONObject("rain").getDouble("1h");
        report.put("rainfall",    rain);
        report.put("pressure",    d.getJSONObject("main").getDouble("pressure"));
        report.put("timestamp",   LocalDateTime.now().toString());
        System.out.println("  [RMI] getWeatherReport(" + stationId + ") → dispatched");
        return report;
    }

    @Override
    public List<String> listStations() throws RemoteException {
        return new ArrayList<>(STATIONS.keySet());
    }
}