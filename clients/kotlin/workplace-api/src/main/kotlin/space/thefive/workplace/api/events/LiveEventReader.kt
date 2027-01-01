package space.thefive.workplace.api.events

import java.time.DateTimeException
import java.time.LocalDate
import java.time.OffsetDateTime
import java.util.UUID
import kotlinx.serialization.KSerializer
import kotlinx.serialization.Serializable
import kotlinx.serialization.SerializationException
import kotlinx.serialization.SerializationStrategy
import kotlinx.serialization.descriptors.PrimitiveKind
import kotlinx.serialization.descriptors.PrimitiveSerialDescriptor
import kotlinx.serialization.descriptors.SerialDescriptor
import kotlinx.serialization.encoding.Decoder
import kotlinx.serialization.encoding.Encoder
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive

private val liveJson = Json { ignoreUnknownKeys = true }

@Serializable
private class Envelope(val v: Int, val type: String, val data: JsonElement)

/**
 * The event in a broadcast, or null for one that this version of the app does not know.
 * Throws an [IllegalArgumentException] when a known event breaks the contract.
 */
fun readLiveEvent(payload: JsonObject): LiveEvent? {
    val envelope = liveJson.decodeFromJsonElement(Envelope.serializer(), payload)
    val serializer = liveEventSerializers[envelope.type]
    return if (envelope.v == 1 && serializer != null) {
        liveJson.decodeFromJsonElement(serializer, envelope.data)
    } else {
        null
    }
}

internal fun <T> liveMessage(type: String, serializer: SerializationStrategy<T>, event: T): JsonObject =
    JsonObject(
        mapOf(
            "v" to JsonPrimitive(1),
            "type" to JsonPrimitive(type),
            "data" to liveJson.encodeToJsonElement(serializer, event),
        ),
    )

internal fun <T : Any> textSerializer(
    name: String,
    read: (String) -> T,
    write: (T) -> String = { it.toString() },
): KSerializer<T> = object : KSerializer<T> {
    override val descriptor: SerialDescriptor =
        PrimitiveSerialDescriptor("space.thefive.workplace.api.events.$name", PrimitiveKind.STRING)

    override fun deserialize(decoder: Decoder): T {
        val text = decoder.decodeString()
        return try {
            read(text)
        } catch (error: DateTimeException) {
            throw SerializationException("$name cannot be $text", error)
        }
    }

    override fun serialize(encoder: Encoder, value: T) = encoder.encodeString(write(value))
}

internal object IdSerializer : KSerializer<UUID> by textSerializer("Id", UUID::fromString)

internal object TimeSerializer : KSerializer<OffsetDateTime> by textSerializer("Time", OffsetDateTime::parse)

internal object DaySerializer : KSerializer<LocalDate> by textSerializer("Day", LocalDate::parse)

typealias Id = @Serializable(with = IdSerializer::class) UUID

typealias Time = @Serializable(with = TimeSerializer::class) OffsetDateTime

typealias Day = @Serializable(with = DaySerializer::class) LocalDate
