import UIKit
import WebKit

/// Noirly Gym's own video view: a WKWebView that shows YouTube's official embed player for one
/// video. No third-party player library, and the app never fetches or decodes the video stream;
/// YouTube's player does that inside the web view, as YouTube allows.
@objc(NoirlyYouTubeView)
final class NoirlyYouTubeView: UIView, WKNavigationDelegate {
  /// YouTube asks embedded players in apps to send the app id as the page origin.
  private static let appHost = "com.noirly.gym"
  private static let baseURL = URL(string: "https://\(appHost)")!
  private static let idPattern = try! NSRegularExpression(pattern: "^[A-Za-z0-9_-]{11}$")

  private let webView: WKWebView
  private var loadedId: String?

  @objc var videoId: NSString? {
    didSet { load(videoId as String?) }
  }

  override init(frame: CGRect) {
    let config = WKWebViewConfiguration()
    config.allowsInlineMediaPlayback = true
    config.mediaTypesRequiringUserActionForPlayback = []
    webView = WKWebView(frame: .zero, configuration: config)
    super.init(frame: frame)
    backgroundColor = .black
    webView.isOpaque = false
    webView.backgroundColor = .black
    webView.scrollView.isScrollEnabled = false
    webView.navigationDelegate = self
    webView.autoresizingMask = [.flexibleWidth, .flexibleHeight]
    webView.frame = bounds
    addSubview(webView)
  }

  required init?(coder: NSCoder) {
    fatalError("init(coder:) is not used")
  }

  deinit {
    webView.stopLoading()
    webView.navigationDelegate = nil
  }

  private func load(_ id: String?) {
    guard id != loadedId else { return }
    loadedId = id
    guard let id = id,
      Self.idPattern.firstMatch(in: id, range: NSRange(id.startIndex..., in: id)) != nil
    else {
      webView.loadHTMLString("", baseURL: nil)
      return
    }
    webView.loadHTMLString(Self.embedHTML(id), baseURL: Self.baseURL)
  }

  // Tapping the YouTube logo or title tries to leave the player. Open those in the YouTube app
  // or Safari instead of inside the embed.
  func webView(
    _ webView: WKWebView,
    decidePolicyFor action: WKNavigationAction,
    decisionHandler: @escaping (WKNavigationActionPolicy) -> Void
  ) {
    let isMainFrame = action.targetFrame?.isMainFrame ?? true
    if isMainFrame, let url = action.request.url, let host = url.host,
      !host.hasSuffix(Self.appHost), url.scheme == "https"
    {
      UIApplication.shared.open(url)
      decisionHandler(.cancel)
      return
    }
    decisionHandler(.allow)
  }

  private static func embedHTML(_ id: String) -> String {
    """
    <!DOCTYPE html>
    <html><head>
    <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
    <style>html,body{margin:0;padding:0;height:100%;background:#000;overflow:hidden}
    iframe{position:absolute;inset:0;width:100%;height:100%;border:0}</style>
    </head><body>
    <iframe src="https://www.youtube-nocookie.com/embed/\(id)?playsinline=1&rel=0&modestbranding=1&origin=\(baseURL.absoluteString)"
      allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
      referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
    </body></html>
    """
  }
}
