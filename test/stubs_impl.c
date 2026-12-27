/* Ham gia toi thieu de lien ket test_ppg.c (co #include main_fixed.c) tren may tinh.
 * Khong ham nao duoc goi trong test thuat toan; chung chi can ton tai. */
#include <stdarg.h>
#include <stdio.h>
#include "freertos/task.h"
#include "driver/i2c_master.h"
#include "esp_log.h"

esp_err_t i2c_new_master_bus(const i2c_master_bus_config_t *c, i2c_master_bus_handle_t *h)
{ (void)c; *h = NULL; return ESP_OK; }
esp_err_t i2c_master_bus_add_device(i2c_master_bus_handle_t b, const i2c_device_config_t *c,
                                    i2c_master_dev_handle_t *h)
{ (void)b; (void)c; *h = NULL; return ESP_OK; }
esp_err_t i2c_master_probe(i2c_master_bus_handle_t b, uint16_t a, int t)
{ (void)b; (void)a; (void)t; return ESP_FAIL; }
esp_err_t i2c_master_transmit(i2c_master_dev_handle_t d, const uint8_t *w, size_t n, int t)
{ (void)d; (void)w; (void)n; (void)t; return ESP_OK; }
esp_err_t i2c_master_transmit_receive(i2c_master_dev_handle_t d, const uint8_t *w, size_t wn,
                                      uint8_t *r, size_t rn, int t)
{ (void)d; (void)w; (void)wn; (void)r; (void)rn; (void)t; return ESP_FAIL; }
void vTaskDelay(const TickType_t x) { (void)x; }
TickType_t xTaskGetTickCount(void) { return 0; }
void esp_log_stub(const char *tag, const char *fmt, ...) { (void)tag; (void)fmt; }
