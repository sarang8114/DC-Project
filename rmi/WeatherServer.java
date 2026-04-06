import java.rmi.registry.LocateRegistry;
import java.rmi.registry.Registry;

public class WeatherServer {
    public static void main(String[] args) {
        try {
            WeatherServiceImpl service = new WeatherServiceImpl();
            Registry registry = LocateRegistry.createRegistry(1099);
            registry.rebind("WeatherService", service);
            System.out.println("================================================");
            System.out.println("  WeatherNet RMI Server  [LIVE DATA MODE]");
            System.out.println("  Listening on  : rmi://localhost:1099/WeatherService");
            System.out.println("  Protocol      : Java RMI over JRMP");
            System.out.println("  Semantics     : At-most-once");
            System.out.println("================================================");
        } catch (Exception e) {
            System.err.println("RMI Server error: " + e.getMessage());
            e.printStackTrace();
        }
    }
}