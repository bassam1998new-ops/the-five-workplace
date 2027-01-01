import Foundation

extension LiveEvent {
    /// The event in a broadcast, or nil for one that this version of the app does not know.
    /// Throws when a known event breaks the contract.
    public static func read(_ payload: Data) throws -> LiveEvent? {
        let decoder = JSONDecoder()
        decoder.dateDecodingStrategy = .custom { decoder in
            let container = try decoder.singleValueContainer()
            guard let time = time(try container.decode(String.self)) else {
                throw DecodingError.dataCorruptedError(in: container, debugDescription: "Not an ISO 8601 time")
            }
            return time
        }
        return try decoder.decode(LiveEnvelope.self, from: payload).event
    }

    /// Postgres writes up to six digits after the second and leaves out zeros; Foundation reads none or three.
    private static func time(_ text: String) -> Date? {
        guard let digits = text.range(of: #"\.[0-9]+"#, options: .regularExpression) else {
            return ISO8601DateFormatter().date(from: text)
        }
        let whole = ISO8601DateFormatter().date(from: text.replacingCharacters(in: digits, with: ""))
        return Double("0\(text[digits])").flatMap { whole?.addingTimeInterval($0) }
    }
}

/// The envelope of an event that the app sends itself.
public struct LiveMessage<Event: Encodable & Sendable>: Encodable, Sendable {
    public let v = 1
    public let type: String
    public let data: Event
}
