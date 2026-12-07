#include <Arduino.h>
#include <esp_arduino_version.h>
#include <WiFi.h>
#include <PubSubClient.h>

constexpr char MQTT_HOST[] = "test.mosquitto.org";
constexpr char MQTT_TOPIC[] = "radar-sense/demo-7a2cf9e1/reading";
WiFiClient network;
PubSubClient mqtt(network);
unsigned long lastMqttAttempt = 0;

void serviceMqtt() {
  if (WiFi.status() != WL_CONNECTED) return;
  if (!mqtt.connected() && millis() - lastMqttAttempt >= 3000) {
    lastMqttAttempt = millis();
    char clientId[32];
    snprintf(clientId, sizeof(clientId), "radar-%08lx-%08lx",
             static_cast<unsigned long>(esp_random()), static_cast<unsigned long>(esp_random()));
    mqtt.connect(clientId);
  }
  mqtt.loop();
}

constexpr int TRIG_PIN = 18;
constexpr int ECHO_PIN = 19;
constexpr int SERVO_PIN = 13;
constexpr int RANGE_CM = 100;
constexpr int PWM_BITS = 14;
constexpr int PWM_CHANNEL = 0;
int angle = 0;
int step = 5;

void setup() {
  Serial.begin(115200);
  WiFi.mode(WIFI_STA);
  WiFi.begin("Wokwi-GUEST", "", 6);
  mqtt.setServer(MQTT_HOST, 1883);
  mqtt.setSocketTimeout(2);
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
#if ESP_ARDUINO_VERSION_MAJOR >= 3
  ledcAttach(SERVO_PIN, 50, PWM_BITS);
#else
  ledcSetup(PWM_CHANNEL, 50, PWM_BITS);
  ledcAttachPin(SERVO_PIN, PWM_CHANNEL);
#endif
}

void pointServo(int degrees) {
  // Pulso de 0,5 a 2,5 ms em um periodo de 20 ms.
  const long pulseUs = map(degrees, 0, 180, 500, 2500);
  const long duty = pulseUs * ((1L << PWM_BITS) - 1) / 20000;
#if ESP_ARDUINO_VERSION_MAJOR >= 3
  ledcWrite(SERVO_PIN, duty);
#else
  ledcWrite(PWM_CHANNEL, duty);
#endif
}

void loop() {
  pointServo(angle);
  delay(150);
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);
  const unsigned long echoUs = pulseIn(ECHO_PIN, HIGH, 30000);
  const long distance = lround(echoUs / 58.0);
  char reading[96];
  if (distance > 0 && distance <= RANGE_CM) {
    snprintf(reading, sizeof(reading), "{\"angle\":%d,\"distance\":%ld,\"detected\":true}", angle, distance);
  } else {
    snprintf(reading, sizeof(reading), "{\"angle\":%d,\"distance\":null,\"detected\":false}", angle);
  }
  Serial.println(reading);
  serviceMqtt();
  if (mqtt.connected()) mqtt.publish(MQTT_TOPIC, reading); else {
    Serial.printf("{\"angle\":%d,\"distance\":null,\"detected\":false}\n", angle);
  }

  if (angle == 180) step = -5;
  if (angle == 0) step = 5;
  angle += step;
}
