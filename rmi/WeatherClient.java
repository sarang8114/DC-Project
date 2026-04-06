import java.rmi.registry.LocateRegistry;
import java.rmi.registry.Registry;
import java.util.Map;

/**
 * Single-station client called by the Python REST bridge per request.
 * Outputs key:value lines that the bridge parses.
 */
public class WeatherClientSingle {
    public static void main(String[] args) {
        if (args.length == 0) { System.err.println("Usage: WeatherClientSingle <station_id>"); return; }
        String stationId = args[0];
        try {
            Registry registry = LocateRegistry.getRegistry("localhost", 1099);
            IWeatherService stub = (IWeatherService) registry.lookup("WeatherService");
            Map<String, Object> report = stub.getWeatherReport(stationId);
            report.forEach((k, v) -> System.out.println(k + " : " + v));
        } catch (Exception e) {
            System.err.println("Error: " + e.getMessage());
        }
    }
}