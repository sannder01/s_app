using System.Diagnostics;

namespace LittleUs;

/// <summary>First run: shows a code and waits until the person approves it on the website.</summary>
public class PairForm : Form
{
    readonly Api api;
    readonly Label code = new() { AutoSize = false, Height = 64, Dock = DockStyle.Top, TextAlign = ContentAlignment.MiddleCenter, Font = new Font("Consolas", 26, FontStyle.Bold) };
    readonly Label status = new() { AutoSize = false, Height = 44, Dock = DockStyle.Top, TextAlign = ContentAlignment.MiddleCenter, ForeColor = Color.DimGray };
    readonly Button open = new() { Height = 40, Dock = DockStyle.Top, Text = S.T("Open in browser", "Открыть в браузере") };
    Api.StartResult? session;
    public Saved? Result { get; private set; }

    public PairForm(Api api)
    {
        this.api = api;
        Text = "Little Us";
        Icon = TrayApp.AppIcon;
        FormBorderStyle = FormBorderStyle.FixedDialog;
        MaximizeBox = MinimizeBox = false;
        StartPosition = FormStartPosition.CenterScreen;
        ClientSize = new Size(380, 230);
        Padding = new Padding(20);
        BackColor = Color.FromArgb(250, 248, 244);
        Font = new Font("Segoe UI", 10);
        var title = new Label
        {
            AutoSize = false, Height = 56, Dock = DockStyle.Top, TextAlign = ContentAlignment.MiddleCenter,
            Text = S.T("Connect this computer to Little Us.\nYour code:", "Подключи этот компьютер к Little Us.\nТвой код:"),
        };
        open.Click += (_, _) => OpenLink();
        Controls.Add(open);
        Controls.Add(status);
        Controls.Add(code);
        Controls.Add(title);
        Shown += async (_, _) => await Run();
    }

    void OpenLink()
    {
        if (session != null) Process.Start(new ProcessStartInfo(session.LinkUrl) { UseShellExecute = true });
    }

    async Task Run()
    {
        while (!IsDisposed)
        {
            try
            {
                status.Text = S.T("Getting a code…", "Получаем код…");
                session = await api.StartPairing();
                code.Text = session.Code;
                status.Text = S.T("Press \"Connect\" on the website…", "Нажми «Подключить» на сайте…");
                OpenLink();
                var until = DateTime.UtcNow.AddMinutes(10);
                while (!IsDisposed && DateTime.UtcNow < until)
                {
                    await Task.Delay(3000);
                    var r = await api.Poll(session);
                    if (r == null) break; // expired: get a new code
                    if (r.Status == "approved" && r.Token != null)
                    {
                        Result = new Saved(r.Token, api.Server, r.DisplayName ?? "");
                        DialogResult = DialogResult.OK;
                        Close();
                        return;
                    }
                }
            }
            catch
            {
                status.Text = S.T("No connection. Trying again…", "Нет связи. Пробуем ещё раз…");
                await Task.Delay(5000);
            }
        }
    }
}
