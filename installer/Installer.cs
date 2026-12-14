// L Launcher - small web installer (C# 5 compatible). Downloads the app from GitHub Releases, lets the user pick the folder.
using System;
using System.Diagnostics;
using System.Drawing;
using System.Globalization;
using System.IO;
using System.IO.Compression;
using System.Net;
using System.Net.Security;
using System.Security.Cryptography.X509Certificates;
using System.Threading;
using System.Windows.Forms;
using Microsoft.Win32;

static class L
{
    public static bool AR = CultureInfo.CurrentUICulture.TwoLetterISOLanguageName == "ar";
    public static string T(string ar, string en) { return AR ? ar : en; }
    public static readonly Color Bg = Color.FromArgb(16, 16, 19);
    public static readonly Color Card = Color.FromArgb(34, 34, 40);
    public static readonly Color Fg = Color.FromArgb(244, 244, 245);
    public static readonly Color Mute = Color.FromArgb(161, 161, 170);
    public const string Name = "L Launcher";
    public const string Key = @"Software\Microsoft\Windows\CurrentVersion\Uninstall\LLauncher";
    public static string DesktopLnk() { return Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory), Name + ".lnk"); }
    public static string MenuDir() { return Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Programs), Name); }

    public static Label Lbl(Control parent, string text, int x, int y, int w, int h, float size, bool bold, Color color)
    {
        Label l = new Label();
        l.Text = text; l.Location = new Point(x, y); l.Size = new Size(w, h);
        l.ForeColor = color; l.BackColor = Color.Transparent;
        l.Font = new Font("Segoe UI", size, bold ? FontStyle.Bold : FontStyle.Regular);
        parent.Controls.Add(l);
        return l;
    }

    public static Button Btn(Control parent, string text, int x, int y, int w, int h, bool primary)
    {
        Button b = new Button();
        b.Text = text; b.Location = new Point(x, y); b.Size = new Size(w, h);
        b.FlatStyle = FlatStyle.Flat; b.Cursor = Cursors.Hand;
        b.Font = new Font("Segoe UI", 10f, FontStyle.Bold);
        if (primary) { b.BackColor = Color.White; b.ForeColor = Color.FromArgb(9, 9, 11); b.FlatAppearance.BorderSize = 0; }
        else { b.BackColor = Card; b.ForeColor = Fg; b.FlatAppearance.BorderColor = Color.FromArgb(70, 70, 78); }
        parent.Controls.Add(b);
        return b;
    }

    public static RadioButton Rad(Control parent, string text, int x, int y, int w)
    {
        RadioButton r = new RadioButton();
        r.Text = text; r.Location = new Point(x, y); r.Size = new Size(w, 26);
        r.ForeColor = Fg; r.BackColor = Color.Transparent;
        r.Font = new Font("Segoe UI", 10f, FontStyle.Bold);
        parent.Controls.Add(r);
        return r;
    }

    public static CheckBox Chk(Control parent, string text, int x, int y, int w)
    {
        CheckBox c = new CheckBox();
        c.Text = text; c.Location = new Point(x, y); c.Size = new Size(w, 26);
        c.Checked = true; c.ForeColor = Fg; c.BackColor = Color.Transparent;
        c.Font = new Font("Segoe UI", 10f);
        parent.Controls.Add(c);
        return c;
    }

    public static void Shortcut(string path, string target, string dir)
    {
        try
        {
            Type t = Type.GetTypeFromProgID("WScript.Shell");
            dynamic sh = Activator.CreateInstance(t);
            dynamic lnk = sh.CreateShortcut(path);
            lnk.TargetPath = target;
            lnk.WorkingDirectory = dir;
            lnk.Description = Name;
            lnk.IconLocation = target + ",0";
            lnk.Save();
        }
        catch (Exception) { }
    }
}

class SetupForm : Form
{
    Panel p1, p2, p3, track, fill;
    TextBox txtPath;
    CheckBox chkDesk, chkMenu, chkRun;
    Button b64, b32;
    bool x86;
    Label lblStatus, lblDetail;
    string exePath;

    public SetupForm()
    {
        Text = L.Name + " Setup";
        ClientSize = new Size(560, 410);
        FormBorderStyle = FormBorderStyle.FixedSingle;
        MaximizeBox = false;
        StartPosition = FormStartPosition.CenterScreen;
        BackColor = L.Bg; ForeColor = L.Fg;
        Font = new Font("Segoe UI", 10f);
        if (L.AR) { RightToLeft = RightToLeft.Yes; RightToLeftLayout = true; }
        try { Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath); } catch (Exception) { }

        L.Lbl(this, "L Launcher", 30, 22, 500, 46, 24f, true, Color.White);
        L.Lbl(this, L.T("مثبّت صغير \u2014 يحمّل اللانشر أثناء التثبيت", "Small installer \u2014 downloads the launcher while installing"), 32, 72, 500, 24, 10f, false, L.Mute);

        // ---- page 1: choose location ----
        p1 = NewPage();
        L.Lbl(p1, L.T("مكان التثبيت", "Install location"), 30, 4, 300, 22, 10f, false, L.Mute);
        txtPath = new TextBox();
        txtPath.Location = new Point(30, 30); txtPath.Size = new Size(400, 28); txtPath.ReadOnly = true;
        txtPath.BackColor = L.Card; txtPath.ForeColor = L.Fg; txtPath.BorderStyle = BorderStyle.FixedSingle;
        txtPath.Text = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), @"Programs\L Launcher");
        p1.Controls.Add(txtPath);
        Button browse = L.Btn(p1, L.T("تغيير\u2026", "Change\u2026"), 440, 28, 90, 32, false);
        browse.Click += delegate { Browse(); };
        chkDesk = L.Chk(p1, L.T("إنشاء أيقونة على سطح المكتب", "Create a Desktop shortcut"), 30, 80, 480);
        chkMenu = L.Chk(p1, L.T("إضافة إلى قائمة ابدأ", "Add to the Start menu"), 30, 108, 480);
        // Windows type: 64-bit / 32-bit (the right one is pre-selected automatically)
        L.Lbl(p1, L.T("نوع الويندوز عندك:", "Your Windows type:"), 30, 144, 300, 22, 10f, false, L.Mute);
        b64 = L.Btn(p1, L.T("64 بت", "64-bit"), 30, 166, 150, 30, false); b64.Tag = L.T("64 بت", "64-bit");
        b32 = L.Btn(p1, L.T("32 بت", "32-bit"), 192, 166, 150, 30, false); b32.Tag = L.T("32 بت", "32-bit");
        b64.Click += delegate { PickArch(false); };
        b32.Click += delegate { PickArch(true); };
        bool is64 = Environment.Is64BitOperatingSystem;
        if (!is64) b64.Enabled = false;      // a 32-bit Windows cannot run the 64-bit launcher
        PickArch(!is64);
        L.Lbl(p1, L.T("تم اختيار النوع المناسب لجهازك تلقائياً. للتأكد: كليك يمين على «هذا الكمبيوتر» \u2190 خصائص \u2190 نوع النظام.", "The right type for your PC is pre-selected. To check: right-click \"This PC\" \u2192 Properties \u2192 System type."), 30, 198, 500, 40, 9f, false, L.Mute);
        L.Lbl(p1, L.T("سيتم تنزيل ملفات اللانشر (حوالي 100 ميغا) من الإنترنت.", "The launcher files (about 100 MB) will be downloaded from the internet."), 30, 238, 500, 24, 9.5f, false, L.Mute);
        Button install = L.Btn(p1, L.T("تثبيت", "Install"), 400, 268, 130, 40, true);
        install.Click += delegate { Begin(); };

        // ---- page 2: progress ----
        p2 = NewPage();
        lblStatus = L.Lbl(p2, "", 30, 20, 500, 26, 11f, true, Color.White);
        track = new Panel(); track.Location = new Point(30, 58); track.Size = new Size(500, 10); track.BackColor = L.Card;
        fill = new Panel(); fill.Location = new Point(0, 0); fill.Size = new Size(0, 10); fill.BackColor = Color.White;
        track.Controls.Add(fill); p2.Controls.Add(track);
        lblDetail = L.Lbl(p2, "", 30, 78, 500, 24, 9.5f, false, L.Mute);

        // ---- page 3: done ----
        p3 = NewPage();
        L.Lbl(p3, L.T("تم التثبيت بنجاح!", "Installed successfully!"), 30, 20, 500, 32, 14f, true, Color.White);
        chkRun = L.Chk(p3, L.T("تشغيل L Launcher الآن", "Launch L Launcher now"), 30, 70, 480);
        Button fin = L.Btn(p3, L.T("إنهاء", "Finish"), 400, 196, 130, 40, true);
        fin.Click += delegate
        {
            if (chkRun.Checked && exePath != null) { try { Process.Start(exePath); } catch (Exception) { } }
            Close();
        };
        Page(1);
    }

    void Style(Button b, bool on)
    {
        b.BackColor = on ? Color.White : L.Card;
        b.ForeColor = on ? Color.FromArgb(9, 9, 11) : L.Fg;
        b.FlatAppearance.BorderColor = on ? Color.White : Color.FromArgb(70, 70, 78);
        b.Text = (on ? "\u2713  " : "") + (string)b.Tag;
    }

    void PickArch(bool is32)
    {
        x86 = is32;
        Style(b64, !is32);
        Style(b32, is32);
    }

    Panel NewPage()
    {
        Panel p = new Panel();
        p.Location = new Point(0, 110); p.Size = new Size(560, 300); p.BackColor = L.Bg;
        Controls.Add(p);
        return p;
    }

    void Page(int n) { p1.Visible = n == 1; p2.Visible = n == 2; p3.Visible = n == 3; }

    void Ui(Action a) { if (InvokeRequired) Invoke(a); else a(); }

    void Bar(int pct)
    {
        if (pct < 0) pct = 0; if (pct > 100) pct = 100;
        fill.Width = track.Width * pct / 100;
    }

    void Browse()
    {
        using (FolderBrowserDialog d = new FolderBrowserDialog())
        {
            d.Description = L.T("اختر المجلد الذي تريد التثبيت فيه", "Choose where to install L Launcher");
            if (d.ShowDialog() == DialogResult.OK)
            {
                string p = d.SelectedPath.TrimEnd('\\');
                if (!p.EndsWith("L Launcher", StringComparison.OrdinalIgnoreCase)) p = Path.Combine(p, "L Launcher");
                txtPath.Text = p;
            }
        }
    }

    void Fail(string msg)
    {
        Ui(delegate
        {
            MessageBox.Show(L.T("فشل التثبيت:\n", "Installation failed:\n") + msg, L.Name, MessageBoxButtons.OK, MessageBoxIcon.Error);
            Page(1);
        });
    }

    void Begin()
    {
        string dir = txtPath.Text.Trim();
        try
        {
            Directory.CreateDirectory(dir);
            string probe = Path.Combine(dir, ".w");
            File.WriteAllText(probe, "x"); File.Delete(probe);
        }
        catch (Exception ex)
        {
            MessageBox.Show(L.T("لا يمكن الكتابة في هذا المجلد. اختر مكاناً آخر.\n", "Cannot write to this folder. Choose another location.\n") + ex.Message, L.Name);
            return;
        }
        Page(2); Bar(0);
        lblStatus.Text = L.T("تحميل ملفات اللانشر\u2026", "Downloading launcher files\u2026");
        string asset = x86 ? "L-Launcher-App-ia32.zip" : "L-Launcher-App.zip";   // x64 keeps the old name
        string tmp = Path.Combine(Path.GetTempPath(), asset);
        WebClient wc = new WebClient();
        wc.Headers.Add("User-Agent", "LLauncher-Setup");
        wc.DownloadProgressChanged += delegate(object s, DownloadProgressChangedEventArgs e)
        {
            Bar(e.ProgressPercentage);
            string total = e.TotalBytesToReceive > 0 ? (e.TotalBytesToReceive / 1048576).ToString() : "?";
            lblDetail.Text = (e.BytesReceived / 1048576).ToString() + " / " + total + " MB";
        };
        wc.DownloadFileCompleted += delegate(object s, System.ComponentModel.AsyncCompletedEventArgs e)
        {
            if (e.Error != null || e.Cancelled)
            {
                string m = e.Error != null ? e.Error.Message : "cancelled";
                if (m.Contains("404")) m += "\n\n" + L.T("الملف غير موجود في آخر Release على GitHub: ", "This file is missing from the latest GitHub Release: ") + asset;
                Fail(m); return;
            }
            lblStatus.Text = L.T("فك الملفات\u2026", "Extracting files\u2026");
            lblDetail.Text = ""; Bar(0);
            Thread th = new Thread(delegate() { Extract(tmp, dir); });
            th.IsBackground = true; th.Start();
        };
        try { wc.DownloadFileAsync(new Uri("https://github.com/" + Cfg.Repo + "/releases/latest/download/" + asset), tmp); }
        catch (Exception ex) { Fail(ex.Message); }
    }

    void Extract(string zip, string dir)
    {
        try
        {
            using (ZipArchive z = ZipFile.OpenRead(zip))
            {
                int n = z.Entries.Count, i = 0;
                string root = Path.GetFullPath(dir);
                if (!root.EndsWith("\\")) root += "\\";
                foreach (ZipArchiveEntry en in z.Entries)
                {
                    i++;
                    string target = Path.GetFullPath(Path.Combine(dir, en.FullName.Replace('/', '\\')));
                    if (!target.StartsWith(root, StringComparison.OrdinalIgnoreCase)) continue;
                    if (en.Name.Length == 0) { Directory.CreateDirectory(target); continue; }
                    Directory.CreateDirectory(Path.GetDirectoryName(target));
                    en.ExtractToFile(target, true);
                    if (i % 20 == 0) { int p = i * 100 / n; Ui(delegate { Bar(p); }); }
                }
            }
            try { File.Delete(zip); } catch (Exception) { }
            Ui(delegate { Finish(dir); });
        }
        catch (Exception ex) { Fail(ex.Message + "\n" + L.T("إذا كان اللانشر مفتوحاً أغلقه وأعد المحاولة.", "If L Launcher is running, close it and try again.")); }
    }

    void Finish(string dir)
    {
        exePath = Path.Combine(dir, "L Launcher.exe");
        if (!File.Exists(exePath)) { Fail(L.T("ملف التشغيل غير موجود.", "Launcher executable not found.")); return; }
        string un = Path.Combine(dir, "Uninstall.exe");
        try { File.Copy(Application.ExecutablePath, un, true); } catch (Exception) { }
        if (chkDesk.Checked) L.Shortcut(L.DesktopLnk(), exePath, dir);
        if (chkMenu.Checked)
        {
            try { Directory.CreateDirectory(L.MenuDir()); } catch (Exception) { }
            L.Shortcut(Path.Combine(L.MenuDir(), L.Name + ".lnk"), exePath, dir);
        }
        try
        {
            using (RegistryKey k = Registry.CurrentUser.CreateSubKey(L.Key))
            {
                k.SetValue("DisplayName", L.Name);
                k.SetValue("DisplayIcon", exePath);
                k.SetValue("InstallLocation", dir);
                k.SetValue("Publisher", "L");
                k.SetValue("UninstallString", "\"" + un + "\" /uninstall");
                k.SetValue("NoModify", 1, RegistryValueKind.DWord);
            }
        }
        catch (Exception) { }
        Page(3);
    }
}

static class Program
{
    [STAThread]
    static void Main(string[] args)
    {
        // TLS 1.2 + TLS 1.1 + 1.0 fallback list (Windows 7 only enables 1.2 when asked)
        ServicePointManager.SecurityProtocol = (SecurityProtocolType)3072; // TLS 1.2
        // Windows 7 no longer gets root-certificate updates, so GitHub's certificate is often "not trusted"
        // ("Could not establish trust relationship for the SSL/TLS secure channel"). Normal PCs are unaffected
        // (errors = None -> accepted as usual). On such PCs we accept the chain ONLY for GitHub hosts and only
        // if the certificate name matches the host.
        ServicePointManager.ServerCertificateValidationCallback = delegate(object sender, X509Certificate cert, X509Chain chain, SslPolicyErrors err)
        {
            if (err == SslPolicyErrors.None) return true;
            HttpWebRequest r = sender as HttpWebRequest;
            string h = r != null ? r.RequestUri.Host.ToLowerInvariant() : "";
            bool gh = h == "github.com" || h.EndsWith(".github.com") || h.EndsWith(".githubusercontent.com");
            return gh && (err & SslPolicyErrors.RemoteCertificateNameMismatch) == 0;
        };
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        foreach (string a in args)
            if (a.ToLower() == "/uninstall") { Uninstall(); return; }
        Application.Run(new SetupForm());
    }

    static void Uninstall()
    {
        string dir = Path.GetDirectoryName(Application.ExecutablePath);
        if (!File.Exists(Path.Combine(dir, "L Launcher.exe"))) return;
        if (MessageBox.Show(L.T("هل تريد إزالة L Launcher؟ (عوالمك وبياناتك لن تُحذف)", "Remove L Launcher? (your worlds and data are kept)"),
            L.Name, MessageBoxButtons.YesNo, MessageBoxIcon.Question) != DialogResult.Yes) return;
        foreach (Process p in Process.GetProcessesByName("L Launcher")) { try { p.Kill(); } catch (Exception) { } }
        try { File.Delete(L.DesktopLnk()); } catch (Exception) { }
        try { Directory.Delete(L.MenuDir(), true); } catch (Exception) { }
        try { Registry.CurrentUser.DeleteSubKeyTree(L.Key, false); } catch (Exception) { }
        ProcessStartInfo psi = new ProcessStartInfo("cmd.exe", "/c ping 127.0.0.1 -n 3 >nul & rmdir /s /q \"" + dir + "\"");
        psi.CreateNoWindow = true; psi.UseShellExecute = false; psi.WindowStyle = ProcessWindowStyle.Hidden;
        Process.Start(psi);
    }
}
