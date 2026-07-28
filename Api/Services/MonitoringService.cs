using System.Net.NetworkInformation;
using System.Net.Sockets;
using Dashboard.Api.Data;
using Dashboard.Api.Hubs;
using Dashboard.Api.Models;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;

namespace Dashboard.Api.Services;

public class MonitoringService : BackgroundService
{
    private readonly IServiceProvider _serviceProvider;
    private readonly ILogger<MonitoringService> _logger;
    private readonly IHubContext<MonitorHub> _hubContext;
    private readonly TimeSpan _checkInterval = TimeSpan.FromSeconds(30);

    public MonitoringService(IServiceProvider serviceProvider, ILogger<MonitoringService> logger, IHubContext<MonitorHub> hubContext)
    {
        _serviceProvider = serviceProvider;
        _logger = logger;
        _hubContext = hubContext;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        _logger.LogInformation("Monitoring Service is starting.");

        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                await CheckAllMachinesAndServices(stoppingToken);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error occurred executing monitoring cycle.");
            }

            await Task.Delay(_checkInterval, stoppingToken);
        }

        _logger.LogInformation("Monitoring Service is stopping.");
    }

    private async Task CheckAllMachinesAndServices(CancellationToken stoppingToken)
    {
        using var scope = _serviceProvider.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        var machines = await context.Machines.Include(m => m.Services).ToListAsync(stoppingToken);
        var tasks = new List<Task>();

        foreach (var machine in machines)
        {
            tasks.Add(ProcessMachineAsync(context, machine, stoppingToken));
        }

        await Task.WhenAll(tasks);
        await context.SaveChangesAsync(stoppingToken);
    }

    private async Task ProcessMachineAsync(AppDbContext context, Machine machine, CancellationToken stoppingToken)
    {
        bool wasOnline = machine.IsOnline;
        bool isOnlineNow = await PingHostAsync(machine.IpAddress);

        machine.IsOnline = isOnlineNow;
        bool stateChanged = wasOnline != isOnlineNow;

        // Grava no log de histórico caso o estado mude
        if (stateChanged)
        {
            context.UptimeLogs.Add(new UptimeLog
            {
                MachineId = machine.Id,
                IsOnline = isOnlineNow,
                Timestamp = DateTime.UtcNow
            });
        }

        if (isOnlineNow)
        {
            var serviceTasks = new List<Task>();
            foreach (var service in machine.Services)
            {
                serviceTasks.Add(ProcessServiceAsync(service));
            }
            await Task.WhenAll(serviceTasks);
        }
        else
        {
            // Máquina em baixo, serviços automaticamente em baixo
            foreach (var service in machine.Services)
            {
                service.IsOnline = false;
            }
        }

        // Push real-time update to React frontend
        await _hubContext.Clients.All.SendAsync("MachineStatusChanged", machine, stoppingToken);
    }

    private async Task ProcessServiceAsync(Service service)
    {
        if (service.CheckType == CheckType.Icmp)
        {
            service.IsOnline = true; // Se a máquina responde ao ping, o serviço ICMP base também está
        }
        else if (service.CheckType == CheckType.Tcp)
        {
            service.IsOnline = await CheckTcpPortAsync(service.Machine!.IpAddress, service.Port);
        }
    }

    private async Task<bool> PingHostAsync(string ipAddress)
    {
        try
        {
            using var pinger = new Ping();
            PingReply reply = await pinger.SendPingAsync(ipAddress, 2000);
            return reply.Status == IPStatus.Success;
        }
        catch (Exception ex)
        {
            _logger.LogWarning($"Native ping failed for {ipAddress} (Permission denied on Linux?). Trying fallback...");
            try
            {
                using var process = new System.Diagnostics.Process();
                process.StartInfo.FileName = "ping";
                // -c 1 = 1 packet, -W 2 = 2s timeout
                process.StartInfo.Arguments = $"-c 1 -W 2 {ipAddress}";
                process.StartInfo.UseShellExecute = false;
                process.StartInfo.CreateNoWindow = true;
                process.Start();
                await process.WaitForExitAsync();
                return process.ExitCode == 0;
            }
            catch 
            {
                return false;
            }
        }
    }

    private async Task<bool> CheckTcpPortAsync(string ipAddress, int port)
    {
        try
        {
            using var tcpClient = new TcpClient();
            var connectTask = tcpClient.ConnectAsync(ipAddress, port);
            if (await Task.WhenAny(connectTask, Task.Delay(2000)) == connectTask)
            {
                return tcpClient.Connected;
            }
            return false;
        }
        catch
        {
            return false;
        }
    }
}
