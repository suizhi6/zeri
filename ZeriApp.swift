import SwiftUI
import Combine
import UIKit

@main
@MainActor
struct ZeriApp: App {
    @StateObject private var access = BookAccess()
    @Environment(\.scenePhase) private var phase
    private let timer = Timer.publish(every: 20, on: .main, in: .common).autoconnect()
    var body: some Scene {
        WindowGroup {
            ZStack {
                Color.paper.ignoresSafeArea()
                if access.grant == nil {
                    Activation(access: access)
                } else {
                    BookScreen { access.renewing = true }
                        .sheet(isPresented: $access.renewing) { Activation(access: access) }
                }
            }
            .preferredColorScheme(.light)
            .onChange(of: phase) { p in if p == .active { access.refresh() } }
            .onReceive(timer) { _ in if phase == .active { access.refresh() } }
        }
    }
}

extension Color {
    static let paper = Color(red: 0.969, green: 0.949, blue: 0.906)
    static let cinnabar = Color(red: 0.62, green: 0.18, blue: 0.105)
}

@MainActor
struct Activation: View {
    @ObservedObject var access: BookAccess
    @State private var input = ""
    @State private var status = ""
    @State private var confirm = false
    @FocusState private var typing: Bool
    private func activate(_ replace: Bool) {
        typing = false
        do { let accepted = try access.activate(input, replace: replace); confirm = !accepted }
        catch { status = error.localizedDescription }
    }
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                VStack(spacing: 8) {
                    Image("Seal").resizable().frame(width: 70,height: 70).clipShape(RoundedRectangle(cornerRadius: 15))
                    Text("择日通书").font(.system(size: 30, weight: .bold, design: .serif)).tracking(3).foregroundColor(.cinnabar)
                    Text("iOS 独立版 3.3  ·  舒清东").font(.subheadline).foregroundColor(.secondary)
                }.frame(maxWidth: .infinity).padding(.top, 20)
                Text(access.grant?.label ?? "首次使用，请把本机机器码发给本软件提供方。请勿使用其他设备的注册码。")
                    .font(.callout).fixedSize(horizontal: false, vertical: true)
                VStack(spacing: 12) {
                    Text(access.device).font(.system(size: 17, weight: .semibold, design: .monospaced))
                        .minimumScaleFactor(0.62).lineLimit(1).textSelection(.enabled)
                    Button { UIPasteboard.general.string = access.device; status = "已复制本机机器码" } label: {
                        Label("复制机器码",systemImage:"doc.on.doc").frame(maxWidth: .infinity)
                    }.buttonStyle(.bordered).disabled(access.device.isEmpty)
                }.padding(15).background(.white.opacity(0.77), in: RoundedRectangle(cornerRadius: 14))
                HStack {
                    Text("注册码").bold()
                    Spacer()
                    PasteButton(payloadType: String.self) { items in
                        if let s = items.first { input = String(s.prefix(1024)); status = "" }
                    }.buttonStyle(.borderless)
                }
                TextEditor(text:$input).focused($typing).font(.system(size:15, design:.monospaced))
                    .autocorrectionDisabled().textInputAutocapitalization(.never).frame(height:110)
                    .padding(7).background(.white, in: RoundedRectangle(cornerRadius:12))
                    .accessibilityLabel("粘贴完整的 ZT3 注册码")
                if !status.isEmpty || !access.reason.isEmpty {
                    Text(status.isEmpty ? access.reason : status).font(.footnote).foregroundColor(.cinnabar)
                }
                Button { activate(false) } label: {
                    Text(access.grant == nil ? "激活使用" : "更新授权").bold().frame(maxWidth: .infinity, minHeight: 34)
                }.buttonStyle(.borderedProminent).disabled(input.trimmingCharacters(in:.whitespacesAndNewlines).isEmpty)
                if access.grant != nil { Button("返回通书") { access.renewing = false }.frame(maxWidth:.infinity) }
                Text("请向本软件提供方获取注册码\n签发方：\(License.issuerID)   ·   按北京时间验码").font(.footnote).foregroundColor(.secondary)
            }.frame(maxWidth: 510).padding(22).frame(maxWidth: .infinity)
        }.background(Color.paper.ignoresSafeArea()).tint(.cinnabar).scrollDismissesKeyboard(.interactively)
        .alert("新授权的有效期更短，确定替换吗？", isPresented: $confirm) {
            Button("取消",role:.cancel) {}
            Button("替换",role:.destructive) { activate(true) }
        }
    }
}
