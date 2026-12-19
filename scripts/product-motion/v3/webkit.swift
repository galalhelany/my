import AppKit
import WebKit

let app=NSApplication.shared
app.setActivationPolicy(.accessory)
let mobile=CommandLine.arguments.contains("compact")
let ar=CommandLine.arguments.contains("ar")
let rect=NSRect(x:0,y:0,width:mobile ? 390:1440,height:mobile ? 844:950)
let window=NSWindow(contentRect:rect,styleMask:[.borderless],backing:.buffered,defer:false)
window.isReleasedWhenClosed=false
window.alphaValue=0.01
let config=WKWebViewConfiguration()
config.websiteDataStore=WKWebsiteDataStore.nonPersistent()
let view=WKWebView(frame:rect,configuration:config)
window.contentView=view
let tag=(mobile ? "compact":"wide")+(ar ? "-ar":"")
let sel=mobile ? ".mp-work-card .mp-project-image":"#projects .project-card__media-link"
func later(_ t:Double,_ block:@escaping () -> Void){
 DispatchQueue.main.asyncAfter(deadline:.now()+t,execute:block)
}
func js(_ s:String){
 view.evaluateJavaScript(s){ data,error in
 if let data { print(data) }
 if let error { print(error) }
 }
}
func snap(_ name:String){
 view.takeSnapshot(with:nil){ image,error in
 if let t=image?.tiffRepresentation,let out=NSBitmapImageRep(data:t)?.representation(using:.png,properties:[:]){
 try? out.write(to:URL(fileURLWithPath:"work/v3/kit-\(tag)-\(name).png"))
 }
 }
}
class Loaded: NSObject,WKNavigationDelegate {
 var started=false
 func webView(_ view:WKWebView,didFinish navigation:WKNavigation!) {
 print(view.url?.lastPathComponent ?? "-")
 if started {return}
 started=true
 later(0.4){
 js("window.media=document.querySelector('\(sel)'); media.scrollIntoView({block:'center',behavior:'instant'}); [media.href,media.offsetWidth,media.dataset.motionState]")
 }
 later(0.8){
 js("media.dispatchEvent(new PointerEvent('pointerenter',{pointerType:'mouse'})); media.dataset.motionState")
 }
 later(mobile ? 3.3:4.4){js("media.dataset.motionState");snap("selection")}
 later(mobile ? 8.4:9.35){js("media.dataset.motionState");snap("receipt")}
 later(mobile ? 13.15:14.25){js("media.dataset.motionState");snap("review")}
 later(mobile ? 17.72:18.9){js("media.dataset.motionState");snap("admin")}
 later(22.45){js("media.dataset.motionState");js("media.click()")}
 later(24.4){print(view.url?.lastPathComponent ?? "-");view.goBack()}
 later(26.6){print(view.url?.lastPathComponent ?? "-");WKContentRuleListStore.default().removeContentRuleList(forIdentifier:"LocalProductMotion"){_ in exit(0)}}
 }
}
let ready=Loaded()
view.navigationDelegate=ready
let rules=#"[{"trigger":{"url-filter":"^https://.*"},"action":{"type":"block"}}]"#
WKContentRuleListStore.default().compileContentRuleList(forIdentifier:"LocalProductMotion",encodedContentRuleList:rules){list,error in
 guard let list else {exit(1)}
 config.userContentController.add(list)
 window.orderBack(nil)
 let target="http://127.0.0.1:8695/index"+(ar ? "-ar":"")+".html#projects"
 view.load(URLRequest(url:URL(string:target)!))

}
later(34){exit(2)}
app.run()
