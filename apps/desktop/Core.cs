using System.Globalization;
using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using Microsoft.Win32;

namespace LittleUs;

/// <summary>Tiny bilingual string table (Russian when Windows is in Russian or Kazakh).</summary>
public static class S
{
    public static readonly bool Ru = CultureInfo.CurrentUICulture.TwoLetterISOLanguageName is "ru" or "kk";
    public static string T(string en, string ru) => Ru ? ru : en;
}

public record Saved(string Token, string Server, string DisplayName);

/// <summary>Device token on disk, encrypted for this Windows user (DPAPI).</summary>
public static class Store
{
    static readonly string Dir = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData), "LittleUs");
    static readonly string File_ = Path.Combine(Dir, "device.dat");

    public static Saved? Load()
    {
        try
        {
            if (!File.Exists(File_)) return null;
            var bytes = ProtectedData.Unprotect(File.ReadAllBytes(File_), null, DataProtectionScope.CurrentUser);
            return JsonSerializer.Deserialize<Saved>(bytes);
        }
        catch { return null; }
    }

    public static void Save(Saved s)
    {
        Directory.CreateDirectory(Dir);
        File.WriteAllBytes(File_, ProtectedData.Protect(JsonSerializer.SerializeToUtf8Bytes(s), null, DataProtectionScope.CurrentUser));
    }

    public static void Clear() { try { File.Delete(File_); } catch { } }
}

public static class Autostart
{
    const string Key = @"Software\Microsoft\Windows\CurrentVersion\Run";
    public static bool Enabled
    {
        get { using var k = Registry.CurrentUser.OpenSubKey(Key); return k?.GetValue("LittleUs") != null; }
        set
        {
            using var k = Registry.CurrentUser.CreateSubKey(Key);
            if (value) k.SetValue("LittleUs", $"\"{Environment.ProcessPath}\"");
            else k.DeleteValue("LittleUs", false);
        }
    }
}

public class Unauthorized : Exception { }

public class Api(string server)
{
    public string Server { get; } = server.TrimEnd('/');
    static readonly HttpClient Http = new() { Timeout = TimeSpan.FromSeconds(15) };

    public record StartResult(string Code, string PollSecret, string LinkUrl);
    public record PollResult(string Status, string? Token, string? DisplayName);

    public async Task<StartResult> StartPairing()
    {
        var res = await Http.PostAsJsonAsync($"{Server}/api/desktop/pair/start", new { name = Environment.MachineName, platform = $"Windows {Environment.OSVersion.Version.Build}" });
        res.EnsureSuccessStatusCode();
        return (await res.Content.ReadFromJsonAsync<StartResult>(Json))!;
    }

    public async Task<PollResult?> Poll(StartResult s)
    {
        var res = await Http.PostAsJsonAsync($"{Server}/api/desktop/pair/poll", new { code = s.Code, pollSecret = s.PollSecret });
        if (res.StatusCode == HttpStatusCode.NotFound) return null; // expired
        res.EnsureSuccessStatusCode();
        return await res.Content.ReadFromJsonAsync<PollResult>(Json);
    }

    public async Task Report(string token, Detected d)
    {
        using var req = new HttpRequestMessage(HttpMethod.Post, $"{Server}/api/desktop/activity")
        {
            Content = new StringContent(JsonSerializer.Serialize(new { kind = d.Kind, app = d.App }), Encoding.UTF8, "application/json"),
        };
        req.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);
        var res = await Http.SendAsync(req);
        if (res.StatusCode == HttpStatusCode.Unauthorized) throw new Unauthorized();
        res.EnsureSuccessStatusCode();
    }

    static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);
}
