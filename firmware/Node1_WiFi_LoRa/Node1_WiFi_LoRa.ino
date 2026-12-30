/*
  RESQMESH Node 01 - Dual-Input LoRa Tactical Emergency Node
  -----------------------------------------------------------
  Architecture:
  Node 1 (ESP32) -> LoRa 433 MHz -> Node 2 Relay -> LoRa 433 MHz -> Node 3 Gateway -> USB COM8
  
  Emergency Input Paths:
  1. Physical Hardware SOS Button (GPIO 15, active LOW, debounced)
  2. Laptop Web Application via Offline Local Wi-Fi AP (192.168.4.1)

  Wi-Fi Access Point:
    SSID:     RESQMESH_NODE1
    Password: resqmesh123
    IP:       192.168.4.1
    API:      POST / GET http://192.168.4.1/send
*/

#include <WiFi.h>
#include <WebServer.h>
#include <SPI.h>
#include <LoRa.h>

// --- LoRa SX1278 (433 MHz) Hardware Pin Connections ---
#define LORA_SS    5
#define LORA_RST   17
#define LORA_DIO0  4

// LoRa SPI Pin Mapping
#define LORA_SCK   21
#define LORA_MISO  22
#define LORA_MOSI  16

// Physical SOS push button (Active LOW with internal pullup)
#define SOS_BUTTON 15

// Wi-Fi Access Point Configuration
const char* AP_SSID = "RESQMESH_NODE1";
const char* AP_PASS = "resqmesh123";
IPAddress local_ip(192, 168, 4, 1);
IPAddress gateway(192, 168, 4, 1);
IPAddress subnet(255, 255, 255, 0);

WebServer server(80);

// Request ID counter
volatile unsigned long requestCounter = 1;

// Physical button debounce tracking
bool lastButtonState = HIGH;
unsigned long lastPressTime = 0;
const unsigned long debounceDelay = 350; // ms

// Helper to format unique Request ID (RQ001, RQ002, etc.)
String generateRequestId() {
  char buf[12];
  snprintf(buf, sizeof(buf), "RQ%03lu", requestCounter++);
  return String(buf);
}

// Transmit LoRa packet over 433 MHz
bool transmitLoRaPacket(const String& packet) {
  Serial.print("[LORA] Transmitting packet: ");
  Serial.println(packet);

  LoRa.beginPacket();
  LoRa.print(packet);
  int result = LoRa.endPacket();

  if (result == 1) {
    Serial.println("[LORA] Transmission SUCCESS!");
    return true;
  } else {
    Serial.println("[LORA] Transmission FAILED!");
    return false;
  }
}

// Sanitize string (strip commas, colons, and limit length)
String sanitizeText(String str, int maxLen = 40) {
  str.replace(",", " ");
  str.replace(":", " ");
  str.replace("\n", " ");
  str.replace("\r", " ");
  str.trim();
  if (str.length() > maxLen) {
    str = str.substring(0, maxLen);
  }
  return str;
}

// Web Server: Handle /send emergency request
void handleSendEmergency() {
  // Add CORS headers for browser requests
  server.sendHeader("Access-Control-Allow-Origin", "*");
  server.sendHeader("Access-Control-Allow-Methods", "POST, GET, OPTIONS");
  server.sendHeader("Access-Control-Allow-Headers", "Content-Type");

  if (server.method() == HTTP_OPTIONS) {
    server.send(204);
    return;
  }

  // Extract parameters
  String emergencyType = "GENERAL";
  if (server.hasArg("type")) {
    emergencyType = server.arg("type");
    emergencyType.toUpperCase();
  }

  int count = 1;
  if (server.hasArg("count")) {
    int parsed = server.arg("count").toInt();
    if (parsed >= 1) count = parsed;
  }

  String info = "Web SOS dispatch";
  if (server.hasArg("info") && server.arg("info").length() > 0) {
    info = sanitizeText(server.arg("info"), 40);
  }

  String latStr = "";
  String lonStr = "";
  if (server.hasArg("lat") && server.hasArg("lon")) {
    latStr = server.arg("lat");
    lonStr = server.arg("lon");
  }

  // Validate coordinates
  bool hasValidLocation = false;
  if (latStr.length() > 0 && lonStr.length() > 0 && latStr != "NO_GPS" && lonStr != "NO_GPS") {
    float lat = latStr.toFloat();
    float lon = lonStr.toFloat();
    if (lat >= -90.0 && lat <= 90.0 && lon >= -180.0 && lon <= 180.0 && (lat != 0.0 || lon != 0.0)) {
      hasValidLocation = true;
    }
  }

  String reqId = generateRequestId();

  // Construct standard LoRa packet:
  // SOS,RQ003,MEDICAL,COUNT=2,INFO=Person injured,LAT=13.082700,LON=80.270700
  // or with NO_GPS
  String packet = "SOS," + reqId + "," + emergencyType + ",COUNT=" + String(count) + ",INFO=" + info;
  if (hasValidLocation) {
    packet += ",LAT=" + latStr + ",LON=" + lonStr;
  } else {
    packet += ",NO_GPS";
  }

  bool sent = transmitLoRaPacket(packet);

  String jsonResponse = "{";
  jsonResponse += "\"success\":" + String(sent ? "true" : "false") + ",";
  jsonResponse += "\"requestId\":\"" + reqId + "\",";
  jsonResponse += "\"packet\":\"" + packet + "\",";
  jsonResponse += "\"message\":\"" + String(sent ? "SOS transmitted via LoRa 433 MHz" : "LoRa transmission failed") + "\"";
  jsonResponse += "}";

  server.send(sent ? 200 : 500, "application/json", jsonResponse);
}

// Web Server: Node Status
void handleStatus() {
  server.sendHeader("Access-Control-Allow-Origin", "*");
  String json = "{";
  json += "\"node\":\"NODE_1\",";
  json += "\"status\":\"ONLINE\",";
  json += "\"ap\":\"" + String(AP_SSID) + "\",";
  json += "\"ip\":\"192.168.4.1\",";
  json += "\"frequency\":\"433 MHz\",";
  json += "\"requestCount\":" + String(requestCounter - 1);
  json += "}";
  server.send(200, "application/json", json);
}

void handleRoot() {
  server.sendHeader("Access-Control-Allow-Origin", "*");
  String html = "<!DOCTYPE html><html><head><meta name='viewport' content='width=device-width, initial-scale=1'>";
  html += "<title>RESQMESH Node 1</title>";
  html += "<style>body{background:#0b1120;color:#f8fafc;font-family:sans-serif;padding:20px;text-align:center;}";
  html += ".card{background:#1e293b;border:1px solid #334155;border-radius:10px;padding:20px;max-width:400px;margin:auto;}";
  html += "h1{color:#00d2ff;margin:0 0 10px;}p{color:#94a3b8;font-size:14px;}</style></head><body>";
  html += "<div class='card'><h1>RESQMESH NODE 1</h1><p>Offline LoRa Gateway Interface</p>";
  html += "<p>Wi-Fi AP: <b>" + String(AP_SSID) + "</b><br>IP: 192.168.4.1</p>";
  html += "<p style='color:#10b981'>Status: ONLINE @ 433 MHz</p></div></body></html>";
  server.send(200, "text/html", html);
}

void setup() {
  Serial.begin(115200);
  delay(500);
  Serial.println("\n[SYSTEM] Booting RESQMESH Node 01...");

  // Initialize physical SOS button pin with internal pullup
  pinMode(SOS_BUTTON, INPUT_PULLUP);
  lastButtonState = digitalRead(SOS_BUTTON);

  // Initialize SPI with custom LoRa pinout
  SPI.begin(LORA_SCK, LORA_MISO, LORA_MOSI, LORA_SS);
  LoRa.setPins(LORA_SS, LORA_RST, LORA_DIO0);

  if (!LoRa.begin(433E6)) {
    Serial.println("[ERROR] LoRa SX1278 initialization failed! Check wiring & 3.3V power.");
    while (true) {
      delay(1000);
    }
  }

  // LoRa Radio Parameters
  LoRa.setTxPower(20);
  LoRa.setSpreadingFactor(7);
  LoRa.setSignalBandwidth(125E3);
  LoRa.setCodingRate4(5);
  LoRa.enableCrc();

  Serial.println("[LORA] LoRa SX1278 initialized @ 433 MHz.");

  // Configure Wi-Fi Access Point (Offline local network)
  WiFi.mode(WIFI_AP);
  WiFi.softAPConfig(local_ip, gateway, subnet);
  bool apStarted = WiFi.softAP(AP_SSID, AP_PASS);

  if (apStarted) {
    Serial.print("[WIFI] Access Point active. SSID: ");
    Serial.println(AP_SSID);
    Serial.print("[WIFI] IP Address: ");
    Serial.println(WiFi.softAPIP());
  } else {
    Serial.println("[ERROR] Failed to start Wi-Fi Access Point!");
  }

  // Register Web Server endpoints
  server.on("/", HTTP_GET, handleRoot);
  server.on("/status", HTTP_GET, handleStatus);
  server.on("/send", HTTP_ANY, handleSendEmergency);

  server.begin();
  Serial.println("[HTTP] Node 1 Web Server running on port 80.");
  Serial.println("[SYSTEM] Node 01 READY. Physical SOS button active on GPIO 15.\n");
}

// Periodic LoRa Mesh Heartbeat tracking (10-second interval for automatic disconnection detection)
unsigned long lastHeartbeatTime = 0;
const unsigned long heartbeatInterval = 10000; // 10 seconds

void loop() {
  // Handle incoming HTTP client requests
  server.handleClient();

  // Transmit periodic LoRa heartbeat so Gateway & Dashboard automatically detect liveness
  if (millis() - lastHeartbeatTime >= heartbeatInterval) {
    lastHeartbeatTime = millis();
    transmitLoRaPacket("PING,NODE1,HEARTBEAT");
  }

  // Read physical hardware button with debouncing
  bool currentButtonState = digitalRead(SOS_BUTTON);

  // Transition from HIGH to LOW indicates physical button press
  if (lastButtonState == HIGH && currentButtonState == LOW && (millis() - lastPressTime > debounceDelay)) {
    lastPressTime = millis();
    Serial.println("\n[HARDWARE] >>> Physical SOS Switch Pressed on Node 01!");

    String reqId = generateRequestId();
    // Standard hardware button packet format
    String packet = "SOS," + reqId + ",GENERAL,COUNT=1,INFO=Hardware SOS button,NO_GPS";
    transmitLoRaPacket(packet);
  }

  lastButtonState = currentButtonState;
}
