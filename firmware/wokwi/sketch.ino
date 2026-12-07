#include <Arduino.h>
#include <esp_arduino_version.h>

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
  if (distance > 0 && distance <= RANGE_CM) {
    Serial.printf("{\"angle\":%d,\"distance\":%ld,\"detected\":true}\n", angle, distance);
  } else {
    Serial.printf("{\"angle\":%d,\"distance\":null,\"detected\":false}\n", angle);
  }

  if (angle == 180) step = -5;
  if (angle == 0) step = 5;
  angle += step;
}
