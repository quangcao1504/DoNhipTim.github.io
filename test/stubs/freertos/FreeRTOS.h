/* HEADER GIA cho kiem thu tren may tinh. ESP-IDF mac dinh CONFIG_FREERTOS_HZ = 100 (10 ms/tick). */
#pragma once
#include <stdint.h>

typedef uint32_t TickType_t;
#define portTICK_PERIOD_MS 10
#define pdMS_TO_TICKS(ms) ((TickType_t)((ms) / portTICK_PERIOD_MS))
