import Foundation
import Testing

@testable import WorkplaceAPI

private typealias Object = [String: Any]

/// The samples every app is tested with.
private func samples() throws -> [String: Object] {
    let root = (0..<6).reduce(URL(fileURLWithPath: #filePath)) { url, _ in url.deletingLastPathComponent() }
    let file = root.appendingPathComponent("openapi/workplace-events.v1.samples.json")
    return try #require(try JSONSerialization.jsonObject(with: Data(contentsOf: file)) as? [String: Object])
}

private func read(_ payload: Object) throws -> LiveEvent? {
    try LiveEvent.read(JSONSerialization.data(withJSONObject: payload))
}

@Test func everyGoodSampleIsReadAndEveryBadOneRefused() throws {
    for (type, sample) in try samples() {
        var payload = try #require(sample["good"] as? Object)
        #expect(try read(payload) != nil, "\(type)")

        let fields = try #require(payload["data"] as? Object)
        payload["data"] = fields.merging(try #require(sample["bad"] as? Object)) { _, bad in bad }
        #expect(throws: DecodingError.self, "\(type)") { try read(payload) }
    }
}

@Test func aMessageKeepsItsFields() throws {
    let good = try #require(try samples()["msg.new"]?["good"] as? Object)
    guard case .msgNew(let message) = try read(good) else {
        Issue.record("not a message")
        return
    }

    #expect(message.seq == 41)
    #expect(message.parentId == nil)
    #expect(message.authorKind == .person)
    #expect(message.preview == "صباح الخير 👋")
    #expect(abs(message.createdAt.timeIntervalSince1970 - 1_798_794_930.123456) < 0.0001)
}

@Test func whatANewerServerSendsIsNoCrash() throws {
    let state: Object = ["status": "on_hold", "mood": "good"]

    #expect(try read(["v": 1, "type": "msg.sparkle", "data": Object()]) == nil)
    #expect(try read(["v": 2, "type": "call.state", "data": state]) == nil)
    #expect(try read(["v": 1, "type": "call.state", "data": state]) == .callState(CallStateEvent(status: .unknown)))
}

@Test func typingIsSentInItsEnvelope() throws {
    let event = TypingEvent(personId: "018f3a5c-1005-7000-8000-000000000005")

    #expect(try LiveEvent.read(JSONEncoder().encode(event.message)) == .typing(event))
    #expect(LiveTopic.channel("c1") == "wp:chan:c1")
}
