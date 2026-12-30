import Foundation
import UserNotifications

/// Asks "were you there?" as each class ends, with Present and Absent on the
/// notification, and nudges once in the evening if anything is still open.
/// Answers wait here until the app has saved them.
enum Reminders {
    static let present = "PRESENT"
    static let absent = "ABSENT"
    private static let category = "CLASS"
    private static let waitingKey = "waiting"
    private static let planKey = "plan"
    /// iOS keeps only this many scheduled notifications for one app.
    private static let limit = 64

    private struct Class: Decodable { let at: Double; let key: String; let title: String; let when: String }
    private struct Day: Decodable { let at: Double; let keys: [String] }
    private struct Plan: Decodable { let classes: [Class]?; let days: [Day]? }

    static func registerActions() {
        let actions = [
            UNNotificationAction(identifier: present, title: "Present", options: []),
            UNNotificationAction(identifier: absent, title: "Absent", options: [])
        ]
        UNUserNotificationCenter.current().setNotificationCategories([
            UNNotificationCategory(identifier: category, actions: actions, intentIdentifiers: [], options: [])
        ])
    }

    private static var marks: [String: String] {
        get { UserDefaults.standard.dictionary(forKey: waitingKey) as? [String: String] ?? [:] }
        set { UserDefaults.standard.set(newValue, forKey: waitingKey) }
    }

    /// Marks given on notifications, as [{"key":…,"v":"P"}].
    static func waiting() -> String {
        let list = marks.map { ["key": $0.key, "v": $0.value] }
        guard let data = try? JSONSerialization.data(withJSONObject: list) else { return "[]" }
        return String(data: data, encoding: .utf8) ?? "[]"
    }

    /// Forgets the marks the app says it has saved.
    static func saved(_ list: String) {
        guard let keys = try? JSONDecoder().decode([String].self, from: Data(list.utf8)) else { return }
        var left = marks
        keys.forEach { left[$0] = nil }
        marks = left
    }

    static func keep(key: String, mark: String) {
        var all = marks
        all[key] = mark
        marks = all
        // An evening nudge with nothing left to ask about is dropped.
        schedule()
    }

    /// Takes over from the previous plan. An empty object turns everything off.
    static func save(plan: String) {
        UserDefaults.standard.set(plan, forKey: planKey)
        if plan.count <= 2 {
            UNUserNotificationCenter.current().removeAllPendingNotificationRequests()
            return
        }
        UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound]) { _, _ in
            DispatchQueue.main.async { schedule() }
        }
    }

    private static func schedule() {
        let text = UserDefaults.standard.string(forKey: planKey) ?? "{}"
        guard let plan = try? JSONDecoder().decode(Plan.self, from: Data(text.utf8)) else { return }
        let answered = marks
        let now = Date().timeIntervalSince1970
        var requests: [(at: Double, id: String, content: UNMutableNotificationContent)] = []

        for c in plan.classes ?? [] where c.at / 1000 > now && answered[c.key] == nil {
            let content = UNMutableNotificationContent()
            content.title = c.title
            content.body = "\(c.when). Were you there?"
            content.sound = .default
            content.categoryIdentifier = category
            content.userInfo = ["key": c.key]
            requests.append((c.at / 1000, "class \(c.key)", content))
        }
        for d in plan.days ?? [] where d.at / 1000 > now && d.keys.contains(where: { answered[$0] == nil }) {
            let content = UNMutableNotificationContent()
            content.title = "Mark today's attendance"
            content.body = "Some classes are not marked yet."
            content.sound = .default
            requests.append((d.at / 1000, "day \(Int(d.at))", content))
        }

        let center = UNUserNotificationCenter.current()
        center.removeAllPendingNotificationRequests()
        for r in requests.sorted(by: { $0.at < $1.at }).prefix(limit) {
            let trigger = UNTimeIntervalNotificationTrigger(timeInterval: max(1, r.at - Date().timeIntervalSince1970), repeats: false)
            center.add(UNNotificationRequest(identifier: r.id, content: r.content, trigger: trigger))
        }
    }
}
