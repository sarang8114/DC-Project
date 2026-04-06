import java.rmi.Remote;
import java.rmi.RemoteException;
import java.util.List;
import java.util.Map;

public interface IWeatherService extends Remote {
    double getTemperature(String stationId) throws RemoteException;
    double getHumidity(String stationId)    throws RemoteException;
    double getWindSpeed(String stationId)   throws RemoteException;
    double getRainfall(String stationId)    throws RemoteException;
    double getPressure(String stationId)    throws RemoteException;
    Map<String, Object> getWeatherReport(String stationId) throws RemoteException;
    List<String> listStations()             throws RemoteException;
}