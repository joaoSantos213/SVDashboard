using System;

namespace Dashboard.Api.Models;

public class TrafficLog
{
    public int Id { get; set; }
    public DateTime Timestamp { get; set; }
    public long DownloadBytesDelta { get; set; }
    public long UploadBytesDelta { get; set; }
    public long RawTotalReceived { get; set; }
    public long RawTotalSent { get; set; }
}
