/* Mo phong phan cung de chay main.c tren may tinh (TF-7). KHONG nap len ESP32.
 * - MAX30102 gia: thanh ghi PART_ID = 0x15; FIFO 32 mau; moi mau 6 byte (Red roi IR),
 *   moi gia tri 18 bit, theo mo ta FIFO trong datasheet MAX30102.
 * - OLED gia o dia chi 0x3C: chi dem so byte nhan duoc.
 * - Thoi gian chi chay khi chuong trinh goi vTaskDelay; het SIM_T_HET giay thi in tong ket va thoat.
 * Tin hieu: chua dat ngon tay toi SIM_T_NGON giay, sau do song sin 72 bpm, R = 0.6 (SpO2 mong 95 %). */
#include <math.h>
#include <stdarg.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "freertos/task.h"
#include "driver/i2c_master.h"
#include "esp_log.h"

#ifndef M_PI
#define M_PI 3.14159265358979323846
#endif

#define SIM_FS      25.0     /* mau/giay sau khi cam bien trung binh 4 mau */
#define SIM_BPM     72.0
#define SIM_R       0.6
#define SIM_T_NGON  12.0     /* giay: truoc moc nay chua dat ngon tay */
#define SIM_T_HET   45.0     /* giay: dung mo phong */

void app_main(void);

struct i2c_master_bus_t { int khong_dung; };
struct i2c_master_dev_t { uint16_t dia_chi; };
static struct i2c_master_bus_t g_bus;
static struct i2c_master_dev_t g_tb[8];
static int g_so_tb = 0;

static double g_t = 0.0;            /* thoi gian mo phong (giay) */
static double g_mau_tiep = -1.0;    /* < 0: cam bien chua chay */
static uint8_t g_fifo[32][6];
static int g_wr = 0, g_rd = 0, g_ovf = 0;
static long g_oled_byte = 0;

static void day_mau(void)
{
    if (g_mau_tiep < 0) return;
    while (g_mau_tiep <= g_t) {
        double t = g_mau_tiep, s = sin(2.0 * M_PI * SIM_BPM / 60.0 * t);
        int ngon = t >= SIM_T_NGON;
        double ir  = ngon ? 100000.0 * (1.0 + 0.01 * s)         : 2000.0;
        double red = ngon ? 80000.0  * (1.0 + SIM_R * 0.01 * s) : 1500.0;
        uint32_t vr = (uint32_t)red & 0x3FFFF, vi = (uint32_t)ir & 0x3FFFF;
        uint8_t *b = g_fifo[g_wr];
        b[0] = (uint8_t)(vr >> 16); b[1] = (uint8_t)(vr >> 8); b[2] = (uint8_t)vr;
        b[3] = (uint8_t)(vi >> 16); b[4] = (uint8_t)(vi >> 8); b[5] = (uint8_t)vi;
        g_wr = (g_wr + 1) & 31;
        if (g_wr == g_rd) { g_ovf++; g_rd = (g_rd + 1) & 31; }
        g_mau_tiep += 1.0 / SIM_FS;
    }
}

static void max_ghi(uint8_t reg, uint8_t val)
{
    switch (reg) {
    case 0x04: g_wr = val & 31; break;
    case 0x05: g_ovf = val; break;
    case 0x06: g_rd = val & 31; break;
    case 0x09:
        if (val & 0x40) { g_mau_tiep = -1.0; g_wr = g_rd = g_ovf = 0; }   /* reset */
        else if ((val & 0x07) == 0x03) g_mau_tiep = g_t;                  /* bat che do SpO2 */
        break;
    default: break;
    }
}

esp_err_t i2c_new_master_bus(const i2c_master_bus_config_t *c, i2c_master_bus_handle_t *h)
{
    if (c->sda_io_num != 21 || c->scl_io_num != 22) {
        printf("SIM_LOI chan I2C sai: SDA=%d SCL=%d\n", c->sda_io_num, c->scl_io_num);
        exit(3);
    }
    *h = &g_bus;
    return ESP_OK;
}

esp_err_t i2c_master_bus_add_device(i2c_master_bus_handle_t b, const i2c_device_config_t *c,
                                    i2c_master_dev_handle_t *h)
{
    (void)b;
    g_tb[g_so_tb].dia_chi = c->device_address;
    *h = &g_tb[g_so_tb++];
    return ESP_OK;
}

esp_err_t i2c_master_probe(i2c_master_bus_handle_t b, uint16_t a, int t)
{
    (void)b; (void)t;
    return (a == 0x57 || a == 0x3C) ? ESP_OK : ESP_FAIL;
}

esp_err_t i2c_master_transmit(i2c_master_dev_handle_t d, const uint8_t *w, size_t n, int t)
{
    (void)t;
    if (d->dia_chi == 0x57) { if (n >= 2) max_ghi(w[0], w[1]); return ESP_OK; }
    if (d->dia_chi == 0x3C) { g_oled_byte += (long)n; return ESP_OK; }
    return ESP_FAIL;
}

esp_err_t i2c_master_transmit_receive(i2c_master_dev_handle_t d, const uint8_t *w, size_t wn,
                                      uint8_t *r, size_t rn, int t)
{
    (void)t;
    if (d->dia_chi != 0x57 || wn < 1) return ESP_FAIL;
    day_mau();
    switch (w[0]) {
    case 0xFF:                                   /* PART_ID */
        r[0] = 0x15;
        return ESP_OK;
    case 0x04:                                   /* FIFO_WR_PTR, OVF_COUNTER, FIFO_RD_PTR */
        r[0] = (uint8_t)g_wr;
        if (rn > 1) r[1] = (uint8_t)g_ovf;
        if (rn > 2) r[2] = (uint8_t)g_rd;
        return ESP_OK;
    case 0x07:                                   /* FIFO_DATA: doc xong thi RD_PTR tu tang */
        for (size_t k = 0; k + 6 <= rn; k += 6) {
            memcpy(&r[k], g_fifo[g_rd], 6);
            g_rd = (g_rd + 1) & 31;
        }
        g_ovf = 0;
        return ESP_OK;
    default:
        memset(r, 0, rn);
        return ESP_OK;
    }
}

void vTaskDelay(const TickType_t x)
{
    g_t += (double)x * portTICK_PERIOD_MS / 1000.0;
    if (g_t > SIM_T_HET) {
        printf("SIM_KET_THUC t=%.1f oled_byte=%ld\n", g_t, g_oled_byte);
        fflush(stdout);
        exit(0);
    }
}

TickType_t xTaskGetTickCount(void) { return (TickType_t)(g_t * 1000.0 / portTICK_PERIOD_MS + 0.5); }

void esp_log_stub(const char *tag, const char *fmt, ...)
{
    va_list ap;
    va_start(ap, fmt);
    printf("LOG %s: ", tag);
    vprintf(fmt, ap);
    printf("\n");
    va_end(ap);
}

int main(void)
{
    setvbuf(stdout, NULL, _IONBF, 0);
    app_main();
    printf("SIM_APP_MAIN_TRA_VE\n");
    return 2;
}
