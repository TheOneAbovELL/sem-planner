import QuickLook
import UIKit
import WebKit

/// Shows the bundled web app and handles notifications, files and links for it.
final class WebViewController: UIViewController, WKScriptMessageHandler, WKNavigationDelegate, WKUIDelegate, QLPreviewControllerDataSource {
    private static let start = URL(string: "semplanner://app/index.html")!
    private var web: WKWebView!
    private var loaded = false
    private var light = false
    private var preview: URL?

    override var preferredStatusBarStyle: UIStatusBarStyle { light ? .darkContent : .lightContent }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .black

        let configuration = WKWebViewConfiguration()
        // A fixed address of its own, so saved data stays put across updates.
        configuration.setURLSchemeHandler(BundledApp(), forURLScheme: "semplanner")
        configuration.userContentController.add(self, name: "app")
        configuration.userContentController.addUserScript(
            WKUserScript(source: bridge(), injectionTime: .atDocumentStart, forMainFrameOnly: true))

        web = WKWebView(frame: .zero, configuration: configuration)
        web.navigationDelegate = self
        web.uiDelegate = self
        web.isOpaque = false
        web.backgroundColor = .black
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.allowsBackForwardNavigationGestures = true
        web.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(web)
        NSLayoutConstraint.activate([
            web.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor),
            web.bottomAnchor.constraint(equalTo: view.bottomAnchor),
            web.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            web.trailingAnchor.constraint(equalTo: view.trailingAnchor)
        ])
        web.load(URLRequest(url: Self.start))
    }

    /// The same calls the Android app offers the page.
    private func bridge() -> String {
        return """
        (function () {
          var waiting = \(quoted(Reminders.waiting()));
          function send(name, args) { window.webkit.messageHandlers.app.postMessage({ name: name, args: args }); }
          window.IOSApp = {
            setWaiting: function (list) { waiting = list; },
            marksWaiting: function () { return waiting; },
            marksSaved: function (keys) {
              var done = JSON.parse(keys);
              waiting = JSON.stringify(JSON.parse(waiting).filter(function (m) { return done.indexOf(m.key) < 0; }));
              send('marksSaved', [keys]);
            },
            remind: function (plan) { send('remind', [plan]); },
            save: function (name, mime, content) { send('save', [name, mime, content]); },
            theme: function (dark) { send('theme', [dark]); }
          };
        })();
        """
    }

    private func quoted(_ text: String) -> String {
        guard let data = try? JSONSerialization.data(withJSONObject: [text]),
              let array = String(data: data, encoding: .utf8) else { return "\"[]\"" }
        return String(array.dropFirst().dropLast())
    }

    /// Lets the page pick up marks given on a notification while it was away.
    func resume() {
        guard loaded else { return }
        web.evaluateJavaScript(
            "window.IOSApp.setWaiting(\(quoted(Reminders.waiting()))); window.dispatchEvent(new Event('appresume'))")
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        loaded = true
        resume()
    }

    /// iOS may close the page to free memory while the app is in the background.
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        loaded = false
        webView.load(URLRequest(url: Self.start))
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let body = message.body as? [String: Any], let name = body["name"] as? String,
              let args = body["args"] as? [Any] else { return }
        switch name {
        case "remind":
            if let plan = args.first as? String { Reminders.save(plan: plan) }
        case "marksSaved":
            if let keys = args.first as? String { Reminders.saved(keys) }
        case "save":
            if args.count == 3, let file = args[0] as? String, let mime = args[1] as? String,
               let content = args[2] as? String { save(file, mime: mime, content: content) }
        case "theme":
            if let dark = args.first as? Bool { theme(dark: dark) }
        default:
            break
        }
    }

    private func theme(dark: Bool) {
        light = !dark
        let colour = dark ? UIColor.black : UIColor(red: 220 / 255, green: 223 / 255, blue: 228 / 255, alpha: 1)
        view.backgroundColor = colour
        web.backgroundColor = colour
        view.window?.overrideUserInterfaceStyle = dark ? .dark : .light
        setNeedsStatusBarAppearanceUpdate()
    }

    /// A calendar opens in a preview that can add it; anything else goes to the share sheet.
    private func save(_ name: String, mime: String, content: String) {
        let url = FileManager.default.temporaryDirectory.appendingPathComponent((name as NSString).lastPathComponent)
        do {
            try content.write(to: url, atomically: true, encoding: .utf8)
        } catch {
            show(UIAlertController(title: "Could not save the file", message: nil, preferredStyle: .alert), button: "OK")
            return
        }
        if mime == "text/calendar" {
            preview = url
            let controller = QLPreviewController()
            controller.dataSource = self
            present(controller, animated: true)
        } else {
            let sheet = UIActivityViewController(activityItems: [url], applicationActivities: nil)
            sheet.popoverPresentationController?.sourceView = view
            sheet.popoverPresentationController?.sourceRect = CGRect(x: view.bounds.midX, y: view.bounds.midY, width: 1, height: 1)
            present(sheet, animated: true)
        }
    }

    func numberOfPreviewItems(in controller: QLPreviewController) -> Int { preview == nil ? 0 : 1 }

    func previewController(_ controller: QLPreviewController, previewItemAt index: Int) -> QLPreviewItem {
        preview! as NSURL
    }

    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = navigationAction.request.url, url.scheme != "semplanner" else {
            decisionHandler(.allow)
            return
        }
        UIApplication.shared.open(url)
        decisionHandler(.cancel)
    }

    /// Links that ask for a new window open in Safari.
    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration,
                 for navigationAction: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let url = navigationAction.request.url { UIApplication.shared.open(url) }
        return nil
    }

    private func show(_ alert: UIAlertController, button: String, then: @escaping () -> Void = {}) {
        alert.addAction(UIAlertAction(title: button, style: .default) { _ in then() })
        present(alert, animated: true)
    }

    func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage message: String,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping () -> Void) {
        show(UIAlertController(title: nil, message: message, preferredStyle: .alert), button: "OK", then: completionHandler)
    }

    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        let alert = UIAlertController(title: nil, message: message, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "Cancel", style: .cancel) { _ in completionHandler(false) })
        show(alert, button: "OK") { completionHandler(true) }
    }
}

/// Serves the single-file build from inside the app.
private final class BundledApp: NSObject, WKURLSchemeHandler {
    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        guard let url = task.request.url,
              let file = Bundle.main.url(forResource: "index", withExtension: "html"),
              let data = try? Data(contentsOf: file) else {
            task.didFailWithError(URLError(.fileDoesNotExist))
            return
        }
        task.didReceive(URLResponse(url: url, mimeType: "text/html", expectedContentLength: data.count, textEncodingName: "utf-8"))
        task.didReceive(data)
        task.didFinish()
    }

    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {}
}
