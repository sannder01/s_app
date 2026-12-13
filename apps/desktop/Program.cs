namespace LittleUs;

static class Program
{
    [STAThread]
    static void Main(string[] args)
    {
        using var single = new Mutex(true, "LittleUs.Desktop.SingleInstance", out var first);
        if (!first)
        {
            MessageBox.Show(S.T("Little Us is already running. Look for the icon in the tray next to the clock",
                                "Little Us уже запущен. Значок в трее возле часов"), "Little Us");
            return;
        }
        var server = args.FirstOrDefault(a => a.StartsWith("--server="))?["--server=".Length..]
                     ?? Environment.GetEnvironmentVariable("LITTLEUS_SERVER")
                     ?? "https://little-us-nu.vercel.app";
        ApplicationConfiguration.Initialize();
        Application.Run(new TrayApp(server));
    }
}
