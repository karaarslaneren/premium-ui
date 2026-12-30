// The Mac's own WebKit (Safari's engine) as a small server for webkit.mjs: one JSON command per line in, one JSON answer per line out.
import Cocoa
import WebKit

final class Quiet: NSWindow { override var canBecomeKey: Bool { true }; override var isKeyWindow: Bool { true }; override var isMainWindow: Bool { true } } // tells its own page it is in use, or hover and focus stay off; it is never brought to the front

final class Page: NSObject, WKNavigationDelegate {
  let view: WKWebView, window: NSWindow; var waiting: Int?
  init(_ size: NSRect) {
    let c = WKWebViewConfiguration(); c.preferences.tabFocusesLinks = true; c.websiteDataStore = .nonPersistent() // no cookies, no history: nothing of the user's Safari
    view = WKWebView(frame: size, configuration: c)
    window = Quiet(contentRect: size, styleMask: [.borderless], backing: .buffered, defer: false)
    super.init(); view.navigationDelegate = self; window.contentView = view; window.ignoresMouseEvents = true; window.acceptsMouseMovedEvents = true
    window.setFrameOrigin(NSPoint(x: -20000, y: -20000)); window.orderBack(nil)
    let still = Selector(("_setWindowOcclusionDetectionEnabled:")) // or WebKit stops timers and animations of a window nobody sees
    if view.responds(to: still) { typealias F = @convention(c) (AnyObject, Selector, Bool) -> Void; unsafeBitCast(view.method(for: still), to: F.self)(view, still, false) }
  }
  func answer(_ id: Int, _ key: String, _ value: Any) {
    if let d = try? JSONSerialization.data(withJSONObject: ["id": id, key: value]) { FileHandle.standardOutput.write(d + Data([10])) }
  }
  func webView(_ w: WKWebView, didFinish n: WKNavigation!) { if let i = waiting { waiting = nil; answer(i, "value", "null") } }
  func webView(_ w: WKWebView, didFail n: WKNavigation!, withError e: Error) { if let i = waiting { waiting = nil; answer(i, "error", e.localizedDescription) } }
  func webView(_ w: WKWebView, didFailProvisionalNavigation n: WKNavigation!, withError e: Error) { self.webView(w, didFail: n, withError: e) }
  var held = false
  func take(_ m: [String: Any]) {
    let id = m["id"] as! Int
    if let u = m["go"] as? String, let url = URL(string: u) {
      waiting = id
      if url.isFileURL { view.loadFileURL(url, allowingReadAccessTo: url.deletingLastPathComponent()) } else { view.load(URLRequest(url: url)) }
    } else if let js = m["run"] as? String {
      view.callAsyncJavaScript("const v = await (0, eval)(src); return JSON.stringify(v === undefined ? null : v)", arguments: ["src": js], in: nil, in: .page) { r in
        switch r {
        case .success(let v): self.answer(id, "value", v as? String ?? "null")
        case .failure(let e): self.answer(id, "error", "\((e as NSError).userInfo["WKJavaScriptExceptionMessage"] ?? e.localizedDescription)")
        } }
    } else if let s = m["size"] as? [Double] {
      window.setContentSize(NSSize(width: s[0], height: s[1])); view.setFrameSize(NSSize(width: s[0], height: s[1])); answer(id, "value", "null")
    } else if let d = m["dark"] as? Bool {
      window.appearance = NSAppearance(named: d ? .darkAqua : .aqua); answer(id, "value", "null")
    } else if let k = m["key"] as? String, let code = m["code"] as? Int { // handed to this window only, never to the system: no other program can get it
      window.makeFirstResponder(view)
      let flags = NSEvent.ModifierFlags(rawValue: UInt(m["flags"] as? Int ?? 0))
      for type in [NSEvent.EventType.keyDown, .keyUp] {
        if let e = NSEvent.keyEvent(with: type, location: .zero, modifierFlags: flags, timestamp: ProcessInfo.processInfo.systemUptime, windowNumber: window.windowNumber, context: nil, characters: k, charactersIgnoringModifiers: k, isARepeat: false, keyCode: UInt16(code)) { if type == .keyDown { view.keyDown(with: e) } else { view.keyUp(with: e) } }
      }
      answer(id, "value", "null")
    } else if let what = m["mouse"] as? String, let x = m["x"] as? Double, let y = m["y"] as? Double { // the same: the user's own pointer stays where it is
      let type: NSEvent.EventType = what == "mousePressed" ? .leftMouseDown : what == "mouseReleased" ? .leftMouseUp : held ? .leftMouseDragged : .mouseMoved
      if let e = NSEvent.mouseEvent(with: type, location: NSPoint(x: x, y: view.frame.height - y), modifierFlags: [], timestamp: ProcessInfo.processInfo.systemUptime, windowNumber: window.windowNumber, context: nil, eventNumber: 0, clickCount: type == .mouseMoved ? 0 : 1, pressure: type == .leftMouseDown ? 1 : 0) {
        switch type { case .leftMouseDown: held = true; view.mouseDown(with: e); case .leftMouseUp: held = false; view.mouseUp(with: e); case .leftMouseDragged: view.mouseDragged(with: e); default:
          let move = Selector(("_simulateMouseMove:")); if view.responds(to: move) { view.perform(move, with: e) } else { view.mouseMoved(with: e) } }
      }
      let after = Selector(("_doAfterProcessingAllPendingMouseEvents:")), done: @convention(block) () -> Void = { self.answer(id, "value", "null") } // answer when the page has had it, as DevTools does
      if view.responds(to: after) { view.perform(after, with: done) } else { done() }
    } else if m["shot"] != nil {
      view.takeSnapshot(with: nil) { img, e in
        if let t = img?.tiffRepresentation, let p = NSBitmapImageRep(data: t)?.representation(using: .png, properties: [:]) { self.answer(id, "value", "\"\(p.base64EncodedString())\"") } else { self.answer(id, "error", "no picture") } }
    } else { answer(id, "error", "unknown command") }
  }
}

let a = CommandLine.arguments, app = NSApplication.shared
app.setActivationPolicy(.prohibited) // no Dock icon, never in front
let page = Page(NSRect(x: 0, y: 0, width: Double(a[1])!, height: Double(a[2])!))
Thread.detachNewThread {
  while let l = readLine() { if let m = try? JSONSerialization.jsonObject(with: Data(l.utf8)) as? [String: Any] { DispatchQueue.main.async { page.take(m) } } }
  exit(0) // the script that started this has gone
}
app.run()
