using System.Text.Json.Serialization;

namespace Dashboard.Api.Models;

public enum CheckType
{
    Icmp,
    Tcp
}

public class Service
{
    public int Id { get; set; }
    public int MachineId { get; set; }
    
    public string Name { get; set; } = string.Empty;
    public int Port { get; set; }
    public CheckType CheckType { get; set; }

    public bool IsOnline { get; set; }

    [JsonIgnore]
    public Machine? Machine { get; set; }
}
