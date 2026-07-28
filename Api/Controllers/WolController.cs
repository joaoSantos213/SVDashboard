using System.Net;
using System.Net.Sockets;
using Dashboard.Api.Data;
using Microsoft.AspNetCore.Mvc;

namespace Dashboard.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class WolController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly ILogger<WolController> _logger;

    public WolController(AppDbContext context, ILogger<WolController> logger)
    {
        _context = context;
        _logger = logger;
    }

    [HttpPost("{machineId}")]
    public async Task<IActionResult> WakeMachine(int machineId)
    {
        var machine = await _context.Machines.FindAsync(machineId);
        if (machine == null) return NotFound("Machine not found.");

        if (string.IsNullOrWhiteSpace(machine.MacAddress))
            return BadRequest("MAC Address is not configured for this machine.");

        try
        {
            await SendWakeOnLanPacketAsync(machine.MacAddress);
            _logger.LogInformation($"Sent Magic Packet to {machine.Name} ({machine.MacAddress})");
            return Ok(new { message = "Magic Packet sent successfully." });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to send Magic Packet.");
            return StatusCode(500, "Failed to send WOL packet.");
        }
    }

    private static async Task SendWakeOnLanPacketAsync(string macAddress)
    {
        var macBytes = macAddress.Split(new[] { ':', '-' }, StringSplitOptions.RemoveEmptyEntries)
            .Select(x => Convert.ToByte(x, 16))
            .ToArray();

        if (macBytes.Length != 6) throw new ArgumentException("Invalid MAC Address format.");

        var packet = new byte[6 + 16 * 6];
        for (int i = 0; i < 6; i++) packet[i] = 0xFF;
        for (int i = 1; i <= 16; i++)
            Buffer.BlockCopy(macBytes, 0, packet, i * 6, 6);

        using var client = new UdpClient();
        client.EnableBroadcast = true;
        await client.SendAsync(packet, packet.Length, new IPEndPoint(IPAddress.Broadcast, 9));
    }
}
