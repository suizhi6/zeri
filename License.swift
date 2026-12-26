import Foundation
import Combine
import Security
import CryptoKit
import UIKit

struct LicenseFailure: LocalizedError {
    let message: String
    init(_ text: String) { message = text }
    var errorDescription: String? { message }
}

// V3 uses a P-256 public key and a 64-byte IEEE P1363 signature, as issued by the desktop manager.
struct License {
    let code: String
    let plan: String
    let end: Date?
    static let issuerID = "3351778698A8"
    static let calendar: Calendar = {
        var c = Calendar(identifier: .gregorian)
        c.timeZone = TimeZone(secondsFromGMT: 28800)!
        return c
    }()
    static func stamp(_ date: Date) -> String {
        let c = calendar.dateComponents([.year, .month, .day], from: date)
        return String(format: "%04d%02d%02d", c.year!, c.month!, c.day!)
    }
    static func date(_ s: String) throws -> Date {
        guard s.utf8.count == 8, s.utf8.allSatisfy({ (48...57).contains($0) }),
              let d = calendar.date(from: DateComponents(year: Int(s.prefix(4)), month: Int(s.dropFirst(4).prefix(2)), day: Int(s.suffix(2)))),
              stamp(d) == s else { throw LicenseFailure("注册码日期无效。") }
        return d
    }
    static func digest(_ data: Data) -> String {
        SHA256.hash(data: data).map { String(format: "%02X", $0) }.joined()
    }
    static func machine(_ identifier: UUID) -> String {
        let prefix = String(digest(Data(("Zeri/iOS/v3/" + identifier.uuidString.lowercased()).utf8)).prefix(20))
        let s = prefix + String(digest(Data(prefix.utf8)).prefix(4))
        return "ZR3-" + stride(from: 0, to: 24, by: 6).map { String(s.dropFirst($0).prefix(6)) }.joined(separator: "-")
    }
    static func publicKey() throws -> P256.Signing.PublicKey {
        guard let url = Bundle.main.url(forResource: "issuer", withExtension: "cer"),
              let cert = SecCertificateCreateWithData(nil, try Data(contentsOf: url) as CFData),
              let publicKey = SecCertificateCopyKey(cert),
              let bytes = SecKeyCopyExternalRepresentation(publicKey, nil),
              String(digest(bytes as Data).prefix(12)) == issuerID else {
            throw LicenseFailure("授权公钥不匹配，请联系作者核对安装包。")
        }
        return try P256.Signing.PublicKey(x963Representation: bytes as Data)
    }
    static func decode(_ chunk: String) throws -> Data {
        let raw = chunk.replacingOccurrences(of: "-", with: "+").replacingOccurrences(of: "_", with: "/")
        let padded = raw + String(repeating: "=", count: (4 - raw.count % 4) % 4)
        guard let bytes = Data(base64Encoded: padded), bytes.base64EncodedString() == padded else { throw LicenseFailure("请检查注册码是否完整。") }
        return bytes
    }
    static func verify(_ input: String, device: String, last: String, now: Date = Date()) throws -> License {
        let code: String = input.filter { !$0.isWhitespace }
        let fields = code.components(separatedBy: ".")
        let invalid = LicenseFailure("注册码无效，请核对签发方及完整的 ZT3 注册码。")
        guard code.utf8.count <= 1024, fields.count == 3, fields[0] == "ZT3" else { throw invalid }
        let payload = try decode(fields[1])
        let rawSignature = try decode(fields[2])
        guard rawSignature.count == 64 else { throw invalid }
        let signature = try P256.Signing.ECDSASignature(rawRepresentation: rawSignature)
        let key = try publicKey()
        guard key.isValidSignature(signature, for: payload), let text = String(data: payload, encoding: .ascii) else { throw invalid }
        let a = text.components(separatedBy: "|")
        // ZERI-WIN-3 is the fixed wire-format identifier for all V3 platforms.
        guard a.count == 6, a[0] == "ZERI-WIN-3", a[5].count == 16, a[5].allSatisfy({ $0.isHexDigit }) else { throw invalid }
        guard a[1] == device else { throw LicenseFailure("注册码不属于本机，请向作者提供这台设备的机器码。") }
        let first = try date(a[3])
        let until: Date? = a[4] == "*" ? nil : try date(a[4])
        let plans = ["T3":"试用 3 天", "T7":"试用 7 天", "M":"月卡", "Y":"年卡", "C":"自定义期限", "P":"永久授权"]
        guard let name = plans[a[2]] else { throw invalid }
        let c = calendar
        switch a[2] {
        case "P": guard until == nil else { throw invalid }
        case "C": guard let end = until, end > first, stamp(end) <= "22000101" else { throw invalid }
        default:
            let units: Calendar.Component = a[2] == "M" ? .month : (a[2] == "Y" ? .year : .day)
            let count = a[2] == "T3" ? 3 : (a[2] == "T7" ? 7 : 1)
            guard let end = until, c.date(byAdding: units, value: count, to: first) == end else { throw invalid }
        }
        guard now >= first, until == nil || stamp(now) >= last else { throw LicenseFailure("请核对手机时间和授权生效日期。") }
        if let end = until, now >= end { throw LicenseFailure("授权已到期，请使用本机机器码续期。") }
        return License(code: code, plan: name, end: until)
    }
    var label: String {
        guard let end = end, let last = Self.calendar.date(byAdding: .day, value: -1, to: end) else { return plan }
        let s = Self.stamp(last)
        return "\(plan) · 有效至 \(s.prefix(4))-\(s.dropFirst(4).prefix(2))-\(s.suffix(2))"
    }
}

@MainActor final class BookAccess: ObservableObject {
    @Published private(set) var grant: License?
    @Published private(set) var device = ""
    @Published var reason = ""
    @Published var renewing = false
    private let store = UserDefaults.standard
    private let storageKey = "cn.shuqingdong.book.v3.authorization"
    init() { refresh() }
    private func validate(_ input: String) throws -> License {
        let last = store.dictionary(forKey: storageKey)?["seen"] as? String ?? ""
        return try License.verify(input, device: device, last: last)
    }
    private func remember(_ new: License) {
        let seen = License.stamp(Date())
        store.set(["code":new.code, "seen":seen], forKey: storageKey)
        grant = new
        reason = ""
    }
    func refresh() {
        guard let id = UIDevice.current.identifierForVendor else {
            grant = nil; renewing = false; reason = "请解锁设备后重新打开。"; return
        }
        let mc = License.machine(id)
        if device != mc { device = mc }
        guard let saved = store.dictionary(forKey: storageKey), let key = saved["code"] as? String else { grant = nil; return }
        let now = Date()
        if let active = grant, active.code == key, (saved["seen"] as? String) == License.stamp(now) { return }
        do { remember(try validate(key)) }
        catch { renewing = false; grant = nil; reason = error.localizedDescription }
    }
    func activate(_ input: String, replace: Bool = false) throws -> Bool {
        guard !device.isEmpty else { throw LicenseFailure("请解锁设备后重新打开。") }
        let next = try validate(input)
        if !replace, let old = grant, let newEnd = next.end, newEnd < (old.end ?? .distantFuture) { return false }
        remember(next); renewing = false; return true
    }
}
