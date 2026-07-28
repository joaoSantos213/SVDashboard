using System.Text.Json.Serialization;

namespace Dashboard.Api.Models;

public class Machine
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string IpAddress { get; set; } = string.Empty;
    public string MacAddress { get; set; } = string.Empty;
    public string? Icon { get; set; }
    
    public bool IsOnline { get; set; }

    [JsonIgnore]
    public ICollection<Service> Services { get; set; } = new List<Service>();
}
