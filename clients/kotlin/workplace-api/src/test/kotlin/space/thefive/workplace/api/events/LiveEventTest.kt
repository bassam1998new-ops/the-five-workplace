package space.thefive.workplace.api.events

import io.kotlintest.shouldBe
import io.kotlintest.shouldNotBe
import io.kotlintest.shouldThrow
import io.kotlintest.specs.ShouldSpec
import java.io.File
import java.time.OffsetDateTime
import java.util.UUID
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.jsonObject

/** The samples every app is tested with. */
private val samples =
    Json.parseToJsonElement(File("../../../openapi/workplace-events.v1.samples.json").readText()).jsonObject

private fun part(type: String, name: String): JsonObject =
    samples.getValue(type).jsonObject.getValue(name).jsonObject

private fun read(json: String): LiveEvent? = readLiveEvent(Json.parseToJsonElement(json).jsonObject)

class LiveEventTest : ShouldSpec({
    samples.keys.forEach { type ->
        should("read the good sample of $type and refuse the bad one") {
            val good = part(type, "good")
            val data = JsonObject(good.getValue("data").jsonObject + part(type, "bad"))

            readLiveEvent(good) shouldNotBe null
            shouldThrow<IllegalArgumentException> { readLiveEvent(JsonObject(good + ("data" to data))) }
        }
    }

    should("keep the fields of a message") {
        val message = readLiveEvent(part("msg.new", "good")) as MsgNewEvent

        message.seq shouldBe 41L
        message.parentId shouldBe null
        message.authorKind shouldBe AuthorKind.PERSON
        message.createdAt shouldBe OffsetDateTime.parse("2027-01-01T09:15:30.123456Z")
    }

    should("not fall over what a newer server sends") {
        read("""{"v":1,"type":"msg.sparkle","data":{}}""") shouldBe null
        read("""{"v":2,"type":"call.state","data":{"status":"live"}}""") shouldBe null
        read("""{"v":1,"type":"call.state","data":{"status":"on_hold","mood":"good"}}""") shouldBe
            CallStateEvent(CallStatus.UNKNOWN)
    }

    should("send typing in its envelope") {
        val person = UUID.fromString("018f3a5c-1005-7000-8000-000000000005")

        readLiveEvent(TypingEvent(person).toMessage()) shouldBe TypingEvent(person)
        LiveTopic.person(person) shouldBe "wp:user:$person"
    }
})
