/* HEADER GIA cho kiem thu tren may tinh. Gan thuoc tinh format(printf) de trinh bien dich
 * bat loi sai kieu trong chuoi dinh dang, giong ESP-IDF that. */
#pragma once
#include "esp_err.h"

void esp_log_stub(const char *tag, const char *fmt, ...) __attribute__((format(printf, 2, 3)));

#define ESP_LOGE(tag, fmt, ...) esp_log_stub(tag, fmt, ##__VA_ARGS__)
#define ESP_LOGW(tag, fmt, ...) esp_log_stub(tag, fmt, ##__VA_ARGS__)
#define ESP_LOGI(tag, fmt, ...) esp_log_stub(tag, fmt, ##__VA_ARGS__)
