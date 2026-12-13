using System.Diagnostics;

namespace LittleUs;

/// <summary>Lives in the tray: detects every 15 s, reports changes (and a keep-alive every 30 s).</summary>
public class TrayApp : ApplicationContext
{
    public static readonly Icon AppIcon = LoadIcon();
    static Icon LoadIcon()
    {
        using var s = typeof(TrayApp).Assembly.GetManifestResourceStream("LittleUs.icon.ico");
        return s != null ? new Icon(s) : SystemIcons.Application;
    }

    static readonly TimeSpan Away = TimeSpan.FromMinutes(5);   // no input: "away from keyboard"
    static readonly TimeSpan Gone = TimeSpan.FromMinutes(15);  // no input for long: stop reporting, you show as offline

    readonly NotifyIcon tray;
    readonly ToolStripMenuItem now = new() { Enabled = false };
    readonly ToolStripMenuItem pause = new();
    readonly ToolStripMenuItem autostart = new(S.T("Start with Windows", "Запускать вместе с Windows"));
    readonly System.Windows.Forms.Timer timer = new() { Interval = 15_000 };
    Api api;
    Saved? saved;
    Detected? last;
    DateTime lastSent = DateTime.MinValue;
    DateTime pausedUntil = DateTime.MinValue;
    bool busy;

    public TrayApp(string server)
    {
        api = new Api(server);
        var menu = new ContextMenuStrip();
        menu.Items.Add(now);
        menu.Items.Add(new ToolStripSeparator());
        menu.Items.Add(pause);
        autostart.Click += (_, _) => { Autostart.Enabled = !Autostart.Enabled; autostart.Checked = Autostart.Enabled; };
        menu.Items.Add(autostart);
        menu.Items.Add(S.T("Open Little Us", "Открыть Little Us"), null, (_, _) => Process.Start(new ProcessStartInfo(api.Server + "/world") { UseShellExecute = true }));
        menu.Items.Add(new ToolStripSeparator());
        menu.Items.Add(S.T("Disconnect this computer", "Отвязать компьютер"), null, (_, _) => Unpair());
        menu.Items.Add(S.T("Quit", "Выйти"), null, (_, _) => Quit());
        pause.Click += (_, _) => TogglePause();

        tray = new NotifyIcon { Icon = AppIcon, Text = "Little Us", ContextMenuStrip = menu, Visible = true };
        tray.DoubleClick += (_, _) => Process.Start(new ProcessStartInfo(api.Server + "/world") { UseShellExecute = true });
        timer.Tick += async (_, _) => await Tick();

        saved = Store.Load();
        if (saved != null) api = new Api(saved.Server);
        if (saved == null && !Pair()) { Quit(); return; }
        Refresh();
        timer.Start();
        _ = Tick();
    }

    bool Pair()
    {
        using var f = new PairForm(api);
        if (f.ShowDialog() != DialogResult.OK || f.Result == null) return false;
        saved = f.Result;
        Store.Save(saved);
        if (!Autostart.Enabled) Autostart.Enabled = true;
        tray.ShowBalloonTip(4000, "Little Us", S.T("Connected. I'm in the tray now", "Подключено. Я теперь живу здесь, в трее"), ToolTipIcon.Info);
        return true;
    }

    bool Paused => DateTime.Now < pausedUntil;

    void TogglePause()
    {
        pausedUntil = Paused ? DateTime.MinValue : DateTime.Now.AddHours(1);
        last = null;
        Refresh();
        if (Paused && saved != null) _ = api.Report(saved.Token, new Detected(null, null)).ContinueWith(_ => { });
        else _ = Tick();
    }

    async Task Tick()
    {
        if (busy || saved == null) return;
        busy = true;
        try
        {
            if (Paused) { Refresh(); return; }
            var idle = Detector.IdleTime();
            if (idle > Gone) { last = null; Refresh(S.T("You're away, not sharing", "Тебя нет за компьютером, ничего не отправляю")); return; }
            var d = Detector.Detect();
            if (idle > Away && d.Kind is not ("watching" or "gaming")) d = new Detected("away", null);
            var changed = last == null || last != d;
            if (changed || DateTime.UtcNow - lastSent > TimeSpan.FromSeconds(30))
            {
                await api.Report(saved.Token, d);
                last = d;
                lastSent = DateTime.UtcNow;
            }
            Refresh();
        }
        catch (Unauthorized)
        {
            Store.Clear();
            saved = null;
            tray.ShowBalloonTip(4000, "Little Us", S.T("This computer was disconnected", "Этот компьютер отвязали"), ToolTipIcon.Warning);
            timer.Stop();
            if (Pair()) { timer.Start(); } else Quit();
        }
        catch
        {
            Refresh(S.T("No connection, will retry", "Нет связи, попробую ещё"));
        }
        finally { busy = false; }
    }

    void Refresh(string? note = null)
    {
        pause.Text = Paused ? S.T("Resume sharing", "Продолжить") : S.T("Pause for 1 hour", "Пауза на 1 час");
        autostart.Checked = Autostart.Enabled;
        var text = note ?? (Paused ? S.T("Paused", "На паузе") : Describe(last));
        now.Text = text;
        var tip = "Little Us · " + text;
        tray.Text = tip.Length > 63 ? tip[..63] : tip;
    }

    static string Describe(Detected? d) => d?.Kind switch
    {
        "gaming" => d.App != null ? S.T($"Playing {d.App}", $"Играю в {d.App}") : S.T("Playing", "Играю"),
        "coding" => S.T($"Coding in {d.App}", $"Пишу код в {d.App}"),
        "working" => S.T($"Working in {d.App}", $"Работаю в {d.App}"),
        "watching" => d.App != null ? S.T($"Watching {d.App}", $"Смотрю {d.App}") : S.T("Watching something", "Что-то смотрю"),
        "music" => S.T("Listening to music", "Слушаю музыку"),
        "browsing" => S.T("Browsing the internet", "Сижу в интернете"),
        "away" => S.T("Away from keyboard", "Не у компьютера"),
        _ => S.T("Nothing to share right now", "Сейчас нечего показывать"),
    };

    void Unpair()
    {
        if (saved != null) _ = api.Report(saved.Token, new Detected(null, null)).ContinueWith(_ => { });
        Store.Clear();
        Autostart.Enabled = false;
        Quit();
    }

    void Quit()
    {
        timer.Stop();
        if (tray != null) tray.Visible = false;
        ExitThread();
    }
}
