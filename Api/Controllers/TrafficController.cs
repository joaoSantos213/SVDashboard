using Microsoft.AspNetCore.Mvc;
using Dashboard.Api.Data;
using Dashboard.Api.Models;
using Microsoft.AspNetCore.SignalR;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using System;

namespace Dashboard.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TrafficController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IHubContext<Dashboard.Api.Hubs.MonitorHub> _hubContext;

    public TrafficController(AppDbContext context, IHubContext<Dashboard.Api.Hubs.MonitorHub> hubContext)
    {
        _context = context;
        _hubContext = hubContext;
    }

    [HttpGet("monthly")]
    public async Task<IActionResult> GetMonthlyTraffic()
    {
        var data = await _context.TrafficLogs
            .GroupBy(t => new { t.Timestamp.Year, t.Timestamp.Month })
            .Select(g => new
            {
                Year = g.Key.Year,
                Month = g.Key.Month,
                Download = g.Sum(x => x.DownloadBytesDelta),
                Upload = g.Sum(x => x.UploadBytesDelta)
            })
            .OrderByDescending(x => x.Year)
            .ThenByDescending(x => x.Month)
            .ToListAsync();

        return Ok(data);
    }

    [HttpGet("daily")]
    public async Task<IActionResult> GetDailyTraffic()
    {
        var data = await _context.TrafficLogs
            .GroupBy(t => new { t.Timestamp.Year, t.Timestamp.Month, t.Timestamp.Day })
            .Select(g => new
            {
                Year = g.Key.Year,
                Month = g.Key.Month,
                Day = g.Key.Day,
                Download = g.Sum(x => x.DownloadBytesDelta),
                Upload = g.Sum(x => x.UploadBytesDelta)
            })
            .OrderByDescending(x => x.Year)
            .ThenByDescending(x => x.Month)
            .ThenByDescending(x => x.Day)
            .Take(30)
            .ToListAsync();

        return Ok(data);
    }

    [HttpGet("ping")]
    public async Task<IActionResult> GetPing()
    {
        try
        {
            var sw = System.Diagnostics.Stopwatch.StartNew();
            using (var tcpClient = new System.Net.Sockets.TcpClient())
            {
                var connectTask = tcpClient.ConnectAsync("1.1.1.1", 53);
                if (await Task.WhenAny(connectTask, Task.Delay(2000)) == connectTask)
                {
                    sw.Stop();
                    return Ok(new { latency = sw.ElapsedMilliseconds });
                }
            }
            return StatusCode(503, new { error = "Ping timeout" });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }

    [HttpPost("update")]
    public async Task<IActionResult> UpdateTraffic([FromBody] TrafficUpdateRequest req)
    {
        var lastLog = await _context.TrafficLogs.OrderByDescending(t => t.Timestamp).FirstOrDefaultAsync();
        long deltaRx = 0;
        long deltaTx = 0;

        if (lastLog != null)
        {
            deltaRx = req.DownloadBytes >= lastLog.RawTotalReceived ? req.DownloadBytes - lastLog.RawTotalReceived : req.DownloadBytes;
            deltaTx = req.UploadBytes >= lastLog.RawTotalSent ? req.UploadBytes - lastLog.RawTotalSent : req.UploadBytes;
        }

        if (deltaRx > 0 || deltaTx > 0 || lastLog == null)
        {
            var newLog = new TrafficLog
            {
                Timestamp = DateTime.UtcNow,
                DownloadBytesDelta = deltaRx,
                UploadBytesDelta = deltaTx,
                RawTotalReceived = req.DownloadBytes,
                RawTotalSent = req.UploadBytes
            };

            _context.TrafficLogs.Add(newLog);
            await _context.SaveChangesAsync();
            
            await _hubContext.Clients.All.SendAsync("TrafficUpdated", newLog);
        }
        return Ok();
    }
}

public class TrafficUpdateRequest
{
    public long DownloadBytes { get; set; }
    public long UploadBytes { get; set; }
}
