import UIKit
import SwiftUI
import WebKit
import CoreLocation
import AVFoundation

struct BookScreen: UIViewControllerRepresentable {
    let renew: () -> Void
    func makeUIViewController(context: Context) -> ReaderController { ReaderController(renew: renew) }
    func updateUIViewController(_ controller: ReaderController, context: Context) {}
    static func dismantleUIViewController(_ controller: ReaderController, coordinator: ()) { controller.teardown() }
}

// WKUserContentController retains handlers. Keep the reader weak to allow expiration and reactivation.
private final class MessageRelay: NSObject, WKScriptMessageHandler {
    weak var owner: ReaderController?
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        owner?.handle(message)
    }
}

final class ReaderController: UIViewController, WKNavigationDelegate, WKUIDelegate, CLLocationManagerDelegate {
    private let renew: () -> Void
    private var browser: WKWebView!
    private let position = CLLocationManager()
    private let speech = AVSpeechSynthesizer()
    private var wantsHeading = false
    private var lastUpdate = Date.distantPast
    private let webRoot = Bundle.main.bundleURL.appendingPathComponent("web", isDirectory: true)
    private var index: URL { webRoot.appendingPathComponent("index.html") }
    private var disposed = false
    private var retried = false
    init(renew: @escaping () -> Void) {
        self.renew = renew
        super.init(nibName: nil, bundle: nil)
    }
    required init?(coder: NSCoder) { fatalError("Storyboard not used") }
    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(red:0.969,green:0.949,blue:0.906,alpha:1)
        let config = WKWebViewConfiguration()
        config.allowsInlineMediaPlayback = true
        let relay = MessageRelay(); relay.owner = self
        config.userContentController.add(relay, name:"book")
        let w = WKWebView(frame:.zero, configuration:config)
        browser = w; w.isOpaque = false; w.backgroundColor = .clear
        w.scrollView.contentInsetAdjustmentBehavior = .never
        w.uiDelegate = self; w.navigationDelegate = self
        w.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(w)
        let safe = view.safeAreaLayoutGuide
        NSLayoutConstraint.activate([w.leadingAnchor.constraint(equalTo:safe.leadingAnchor),w.trailingAnchor.constraint(equalTo:safe.trailingAnchor),w.topAnchor.constraint(equalTo:safe.topAnchor),w.bottomAnchor.constraint(equalTo:safe.bottomAnchor)])
        position.delegate = self; position.headingFilter = 0.8
        NotificationCenter.default.addObserver(self,selector:#selector(pauseServices),name:UIApplication.didEnterBackgroundNotification,object:nil)
        NotificationCenter.default.addObserver(self,selector:#selector(resumeServices),name:UIApplication.didBecomeActiveNotification,object:nil)
        w.loadFileURL(index,allowingReadAccessTo:webRoot)
    }
    func teardown() {
        disposed = true; wantsHeading = false; pauseServices()
        NotificationCenter.default.removeObserver(self)
        browser?.configuration.userContentController.removeScriptMessageHandler(forName:"book")
        browser?.stopLoading(); browser?.navigationDelegate = nil; browser?.uiDelegate = nil
        position.delegate = nil
    }
    @objc private func pauseServices() {
        position.stopUpdatingHeading(); speech.stopSpeaking(at:.immediate)
        browser?.setCameraCaptureState(.none,completionHandler:nil)
        browser?.evaluateJavaScript("window.zrStopCamera?.()",completionHandler:nil)
    }
    @objc private func resumeServices() {
        if wantsHeading && !disposed && CLLocationManager.headingAvailable() { position.startUpdatingHeading() }
    }
    func locationManager(_ manager: CLLocationManager, didUpdateHeading heading: CLHeading) {
        guard wantsHeading, !disposed, heading.headingAccuracy >= 0,
              heading.magneticHeading.isFinite, Date().timeIntervalSince(lastUpdate) > 0.055 else { return }
        lastUpdate = Date()
        browser.evaluateJavaScript("window.zrHeading?.(\(heading.magneticHeading))",completionHandler:nil)
    }
    private func alert(_ message:String) {
        guard !disposed, presentedViewController == nil else { return }
        let a = UIAlertController(title:"择日通书",message:message,preferredStyle:.alert)
        a.addAction(UIAlertAction(title:"知道了",style:.default));present(a,animated:true)
    }
    private func isBook(_ url: URL?) -> Bool {
        guard let url = url, url.isFileURL else { return false }
        return url.standardizedFileURL.path == index.standardizedFileURL.path
    }
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        let url = action.request.url
        if isBook(url) || (action.targetFrame?.isMainFrame == false && url?.scheme == "about") {
            decisionHandler(.allow);return
        }
        decisionHandler(.cancel)
        guard action.navigationType == .linkActivated, let u = url, ["https","tel"].contains(u.scheme ?? ""),presentedViewController == nil else { return }
        let a = UIAlertController(title:"在外部应用打开？",message:u.host ?? u.absoluteString,preferredStyle:.alert)
        a.addAction(UIAlertAction(title:"取消",style:.cancel))
        a.addAction(UIAlertAction(title:"打开",style:.default) { _ in UIApplication.shared.open(u) })
        present(a,animated:true)
    }
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        guard !disposed else {return}
        if !retried {retried = true;webView.loadFileURL(index,allowingReadAccessTo:webRoot)}
        else {alert("网页进程已停止，请关闭应用后重新打开。")}
    }
    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        if (error as NSError).code != NSURLErrorCancelled {alert("无法打开本地资源：" + error.localizedDescription)}
    }
    func webView(_ webView:WKWebView, requestMediaCapturePermissionFor origin:WKSecurityOrigin, initiatedByFrame frame:WKFrameInfo, type:WKMediaCaptureType, decisionHandler:@escaping(WKPermissionDecision)->Void) {
        decisionHandler(isBook(webView.url) && type == .camera ? .prompt : .deny)
    }
    func webView(_ webView:WKWebView, runJavaScriptAlertPanelWithMessage message:String, initiatedByFrame frame:WKFrameInfo, completionHandler:@escaping()->Void) {
        guard presentedViewController == nil else {completionHandler();return}
        let a = UIAlertController(title:"择日通书",message:message,preferredStyle:.alert)
        a.addAction(UIAlertAction(title:"好",style:.default){ _ in completionHandler() });present(a,animated:true)
    }
    func webView(_ webView:WKWebView, runJavaScriptConfirmPanelWithMessage message:String, initiatedByFrame frame:WKFrameInfo, completionHandler:@escaping(Bool)->Void) {
        guard presentedViewController == nil else {completionHandler(false);return}
        let a = UIAlertController(title:"择日通书",message:message,preferredStyle:.alert)
        a.addAction(UIAlertAction(title:"取消",style:.cancel){ _ in completionHandler(false) });a.addAction(UIAlertAction(title:"确定",style:.default){ _ in completionHandler(true) });present(a,animated:true)
    }
    func webView(_ webView:WKWebView, runJavaScriptTextInputPanelWithPrompt prompt:String, defaultText:String?, initiatedByFrame frame:WKFrameInfo, completionHandler:@escaping(String?)->Void) {
        guard presentedViewController == nil else {completionHandler(nil);return}
        let a = UIAlertController(title:"择日通书",message:prompt,preferredStyle:.alert)
        a.addTextField { $0.text = defaultText }
        a.addAction(UIAlertAction(title:"取消",style:.cancel){ _ in completionHandler(nil) });a.addAction(UIAlertAction(title:"确定",style:.default){ [weak a] _ in completionHandler(a?.textFields?.first?.text) });present(a,animated:true)
    }
    fileprivate func handle(_ message: WKScriptMessage) {
        guard !disposed, message.webView === browser, isBook(browser.url), message.frameInfo.isMainFrame,
              let obj = message.body as? [String:Any],let action = obj["action"] as? String else {return}
        let value = obj["text"] as? String ?? ""
        switch action {
        case "renew": wantsHeading = false;pauseServices();renew()
        case "heading":
            wantsHeading = obj["on"] as? Bool == true
            if wantsHeading && CLLocationManager.headingAvailable() { resumeServices() }
            else { position.stopUpdatingHeading(); if wantsHeading { alert("本机没有可用的指南针，请切换到手动定向。") } }
        case "speak":
            guard !value.isEmpty, let voice = AVSpeechSynthesisVoice(language:"zh-CN") else {return}
            speech.stopSpeaking(at:.immediate)
            let utterance = AVSpeechUtterance(string:String(value.prefix(3000)));utterance.voice = voice;speech.speak(utterance)
        case "share": export(value,proposed:obj["name"] as? String ?? "择日通书.txt")
        case "print": printBook(value)
        default: break
        }
    }
    private func export(_ text:String, proposed:String) {
        guard presentedViewController == nil, text.utf8.count < 8_000_000 else {return}
        let raw = String((proposed as NSString).lastPathComponent.prefix(100))
        let name = ["txt","csv","html"].contains((raw as NSString).pathExtension.lowercased()) ? raw : "择日通书.txt"
        let dir = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString,isDirectory:true)
        do {
            try FileManager.default.createDirectory(at:dir,withIntermediateDirectories:true)
            let file = dir.appendingPathComponent(name)
            try Data(text.utf8).write(to:file,options:[.atomic,.completeFileProtection])
            let sheet = UIActivityViewController(activityItems:[file],applicationActivities:nil)
            sheet.popoverPresentationController?.sourceView = view
            sheet.popoverPresentationController?.sourceRect = CGRect(x:view.bounds.midX,y:view.bounds.midY,width:1,height:1)
            sheet.completionWithItemsHandler = { _,_,_,_ in try? FileManager.default.removeItem(at:dir) }
            present(sheet,animated:true)
        } catch { alert("导出失败：" + error.localizedDescription) }
    }
    private func printBook(_ html:String) {
        guard html.utf8.count <= 6_000_000,UIPrintInteractionController.isPrintingAvailable else {alert("当前设备无法打印。");return}
        let printUI = UIPrintInteractionController.shared
        let info = UIPrintInfo(dictionary:nil);info.jobName = "择日通书";info.outputType = .general
        printUI.printInfo = info
        if html.isEmpty { printUI.printFormatter = browser.viewPrintFormatter() }
        else { printUI.printFormatter = UIMarkupTextPrintFormatter(markupText:html) }
        let rect = CGRect(x:view.bounds.midX,y:view.bounds.midY,width:1,height:1)
        printUI.present(from:rect,in:view,animated:true,completionHandler:nil)
    }
}
