namespace Dashboard.Api.Models;

public class UptimeLog
{
    public int Id { get; set; }
    public int MachineId { get; set; }
    public bool IsOnline { get; set; }
    public DateTime Timestamp { get; set; }

    public Machine? Machine { get; set; }
}
