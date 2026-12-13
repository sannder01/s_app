using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Text;

namespace LittleUs;

/// <summary>What the person is doing, guessed from the foreground window and running games. Nothing leaves this class except kind + app name.</summary>
public record Detected(string? Kind, string? App);

public static class Detector
{
    static readonly Dictionary<string, (string Kind, string App)> Known = new(StringComparer.OrdinalIgnoreCase)
    {
        // games
        ["deadlock"] = ("gaming", "Deadlock"), ["project8"] = ("gaming", "Deadlock"),
        ["cs2"] = ("gaming", "Counter-Strike 2"), ["dota2"] = ("gaming", "Dota 2"),
        ["VALORANT-Win64-Shipping"] = ("gaming", "Valorant"), ["League of Legends"] = ("gaming", "League of Legends"),
        ["RobloxPlayerBeta"] = ("gaming", "Roblox"), ["Minecraft.Windows"] = ("gaming", "Minecraft"),
        ["GenshinImpact"] = ("gaming", "Genshin Impact"), ["StarRail"] = ("gaming", "Honkai: Star Rail"), ["ZenlessZoneZero"] = ("gaming", "Zenless Zone Zero"),
        ["FortniteClient-Win64-Shipping"] = ("gaming", "Fortnite"), ["r5apex"] = ("gaming", "Apex Legends"), ["r5apex_dx12"] = ("gaming", "Apex Legends"),
        ["GTA5"] = ("gaming", "GTA V"), ["Overwatch"] = ("gaming", "Overwatch 2"), ["osu!"] = ("gaming", "osu!"), ["TslGame"] = ("gaming", "PUBG"),
        ["RainbowSix"] = ("gaming", "Rainbow Six Siege"), ["eldenring"] = ("gaming", "Elden Ring"), ["Cyberpunk2077"] = ("gaming", "Cyberpunk 2077"),
        ["bg3"] = ("gaming", "Baldur's Gate 3"), ["bg3_dx11"] = ("gaming", "Baldur's Gate 3"), ["Terraria"] = ("gaming", "Terraria"),
        ["Stardew Valley"] = ("gaming", "Stardew Valley"), ["hollow_knight"] = ("gaming", "Hollow Knight"), ["RustClient"] = ("gaming", "Rust"),
        ["destiny2"] = ("gaming", "Destiny 2"), ["witcher3"] = ("gaming", "The Witcher 3"), ["Marvel-Win64-Shipping"] = ("gaming", "Marvel Rivals"),
        ["javaw"] = ("gaming", "Minecraft"), // Java edition; checked against the window title below
        // making things
        ["Code"] = ("coding", "VS Code"), ["Cursor"] = ("coding", "Cursor"), ["devenv"] = ("coding", "Visual Studio"),
        ["idea64"] = ("coding", "IntelliJ IDEA"), ["pycharm64"] = ("coding", "PyCharm"), ["rider64"] = ("coding", "Rider"),
        ["webstorm64"] = ("coding", "WebStorm"), ["clion64"] = ("coding", "CLion"), ["sublime_text"] = ("coding", "Sublime Text"),
        ["RobloxStudioBeta"] = ("coding", "Roblox Studio"), ["Unity"] = ("coding", "Unity"), ["UnrealEditor"] = ("coding", "Unreal Engine"),
        ["blender"] = ("working", "Blender"), ["AfterFX"] = ("working", "After Effects"), ["Photoshop"] = ("working", "Photoshop"),
        ["Illustrator"] = ("working", "Illustrator"), ["Adobe Premiere Pro"] = ("working", "Premiere Pro"), ["Resolve"] = ("working", "DaVinci Resolve"),
        ["Figma"] = ("working", "Figma"), ["WINWORD"] = ("working", "Word"), ["EXCEL"] = ("working", "Excel"), ["POWERPNT"] = ("working", "PowerPoint"),
        ["Notion"] = ("working", "Notion"), ["Obsidian"] = ("working", "Obsidian"), ["CapCut"] = ("working", "CapCut"),
        // listening / watching
        ["Spotify"] = ("music", "Spotify"), ["AIMP"] = ("music", "AIMP"),
        ["vlc"] = ("watching", ""), ["PotPlayerMini64"] = ("watching", ""), ["mpc-hc64"] = ("watching", ""),
    };

    static readonly string[] Browsers = { "chrome", "msedge", "firefox", "opera", "brave", "browser", "vivaldi", "arc", "yandex" };

    static readonly (string Needle, string Kind, string App)[] Sites =
    {
        ("YouTube", "watching", "YouTube"), ("Netflix", "watching", "Netflix"), ("Twitch", "watching", "Twitch"),
        ("Кинопоиск", "watching", "Кинопоиск"), ("Kinopoisk", "watching", "Kinopoisk"), ("Crunchyroll", "watching", "Crunchyroll"),
        ("Яндекс Музыка", "music", ""), ("Yandex Music", "music", ""), ("SoundCloud", "music", ""), ("Spotify", "music", ""),
    };

    public static Detected Detect()
    {
        // a running game wins even when you alt-tab to Discord for a second
        var game = RunningGame();
        if (game != null) return game;

        var hwnd = GetForegroundWindow();
        if (hwnd == IntPtr.Zero) return new(null, null);
        GetWindowThreadProcessId(hwnd, out var pid);
        var path = ImagePath(pid);
        if (path == null) return new(null, null);
        var name = Path.GetFileNameWithoutExtension(path);
        var title = WindowTitle(hwnd);

        if (Known.TryGetValue(name, out var k))
        {
            if (name.Equals("javaw", StringComparison.OrdinalIgnoreCase) && !title.Contains("Minecraft")) return new(null, null);
            return new(k.Kind, k.App == "" ? null : k.App);
        }
        if (Browsers.Any(b => name.Equals(b, StringComparison.OrdinalIgnoreCase)))
        {
            foreach (var s in Sites)
                if (title.Contains(s.Needle, StringComparison.OrdinalIgnoreCase)) return new(s.Kind, s.App == "" ? null : s.App);
            return new("browsing", null);
        }
        var store = StoreGame(path);
        if (store != null) return new("gaming", store);
        return new(null, null);
    }

    static Detected? RunningGame()
    {
        foreach (var p in Process.GetProcesses())
        {
            try
            {
                if (Known.TryGetValue(p.ProcessName, out var k) && k.Kind == "gaming" && p.ProcessName != "javaw") return new(k.Kind, k.App);
            }
            catch { }
            finally { p.Dispose(); }
        }
        return null;
    }

    /// <summary>Any game installed by Steam / Epic: the folder name is the game's name.</summary>
    static string? StoreGame(string path)
    {
        foreach (var marker in new[] { @"\steamapps\common\", @"\Epic Games\" })
        {
            var i = path.IndexOf(marker, StringComparison.OrdinalIgnoreCase);
            if (i < 0) continue;
            var rest = path[(i + marker.Length)..];
            var folder = rest.Split('\\')[0];
            if (folder.Length > 0 && !folder.Contains("Launcher", StringComparison.OrdinalIgnoreCase)) return folder.Length > 60 ? folder[..60] : folder;
        }
        return null;
    }

    public static TimeSpan IdleTime()
    {
        var info = new LASTINPUTINFO { cbSize = (uint)Marshal.SizeOf<LASTINPUTINFO>() };
        if (!GetLastInputInfo(ref info)) return TimeSpan.Zero;
        return TimeSpan.FromMilliseconds(unchecked((uint)Environment.TickCount - info.dwTime));
    }

    static string WindowTitle(IntPtr hwnd)
    {
        var sb = new StringBuilder(512);
        GetWindowText(hwnd, sb, sb.Capacity);
        return sb.ToString();
    }

    static string? ImagePath(uint pid)
    {
        var h = OpenProcess(0x1000 /* QUERY_LIMITED_INFORMATION */, false, pid);
        if (h == IntPtr.Zero) return null;
        try
        {
            var sb = new StringBuilder(1024);
            var size = sb.Capacity;
            return QueryFullProcessImageName(h, 0, sb, ref size) ? sb.ToString() : null;
        }
        finally { CloseHandle(h); }
    }

    [StructLayout(LayoutKind.Sequential)] struct LASTINPUTINFO { public uint cbSize; public uint dwTime; }
    [DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
    [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint pid);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetWindowText(IntPtr hWnd, StringBuilder text, int count);
    [DllImport("user32.dll")] static extern bool GetLastInputInfo(ref LASTINPUTINFO info);
    [DllImport("kernel32.dll")] static extern IntPtr OpenProcess(uint access, bool inherit, uint pid);
    [DllImport("kernel32.dll", CharSet = CharSet.Unicode)] static extern bool QueryFullProcessImageName(IntPtr h, int flags, StringBuilder name, ref int size);
    [DllImport("kernel32.dll")] static extern bool CloseHandle(IntPtr h);
}
