/* May uoc luong nhip tim (HR) va SpO2: ESP32 + MAX30102 + OLED 128x64 (I2C).
 * CHI DUNG CHO HOC TAP, KHONG dung de chan doan y te.
 *
 * - Can ESP-IDF v5.2 tro len (dung driver I2C kieu moi: driver/i2c_master.h). Xem README.md.
 * - Noi day: SDA = GPIO21, SCL = GPIO22; MAX30102 o dia chi 0x57; OLED o 0x3C hoac 0x3D.
 * - idf.py menuconfig -> "HR SpO2 STEM": chon bo dieu khien man (SSD1306 / SH1106),
 *   bat/tat in so lieu CSV qua Serial.
 * - Thuat toan HR/SpO2 nam o ppg.c (C thuan, kiem thu tren may tinh: thu muc test/).
 * - Moi so in ra man hinh, log va CSV deu tao bang so nguyen (khong dung %f). */
#include <stdio.h>
#include <string.h>
#include <stdbool.h>
#include <stdint.h>
#include "sdkconfig.h"
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "driver/i2c_master.h"
#include "esp_err.h"
#include "esp_log.h"
#include "ppg.h"

static const char *TAG = "HR_SPO2";

/* ---------------- Cau hinh ---------------- */
#define I2C_CONG          0       /* cong I2C so 0 cua ESP32 */
#define I2C_SDA_IO        21
#define I2C_SCL_IO        22
#define MAX_ADDR          0x57

/* ---------------- Thanh ghi MAX30102 ---------------- */
#define REG_FIFO_WR_PTR   0x04
#define REG_OVF_COUNTER   0x05
#define REG_FIFO_RD_PTR   0x06
#define REG_FIFO_DATA     0x07
#define REG_FIFO_CONFIG   0x08
#define REG_MODE_CONFIG   0x09
#define REG_SPO2_CONFIG   0x0A
#define REG_LED1_PA       0x0C   /* Red */
#define REG_LED2_PA       0x0D   /* IR  */
#define REG_PART_ID       0xFF

static i2c_master_bus_handle_t s_bus;
static i2c_master_dev_handle_t s_max;
static i2c_master_dev_handle_t s_oled;

/* Doi so thuc khong am thanh chuoi co 'so_le' chu so sau dau cham, chi dung so nguyen.
 * Vi du: 72.46 voi so_le = 1 -> "72.5". Gia tri am, NaN hoac qua lon duoc doi ve 0 / 1000000. */
static void so_thap_phan(char *dst, size_t n, float v, int so_le)
{
    long he = 1;
    for (int i = 0; i < so_le; i++) he *= 10;
    if (!(v >= 0.0f)) v = 0.0f;
    if (v > 1000000.0f) v = 1000000.0f;
    long x = (long)(v * (float)he + 0.5f);
    if (so_le == 0) snprintf(dst, n, "%ld", x);
    else            snprintf(dst, n, "%ld.%0*ld", x / he, so_le, x % he);
}

/* =================== MAX30102 =================== */
static esp_err_t max_write(uint8_t reg, uint8_t val)
{
    uint8_t b[2] = {reg, val};
    return i2c_master_transmit(s_max, b, 2, 100);
}

static esp_err_t max_read_reg(uint8_t reg, uint8_t *dst, size_t len)
{
    return i2c_master_transmit_receive(s_max, &reg, 1, dst, len, 100);
}

static esp_err_t max_init(void)
{
    uint8_t id = 0;
    if (max_read_reg(REG_PART_ID, &id, 1) != ESP_OK || id != 0x15) {
        ESP_LOGE(TAG, "Khong thay MAX30102 (part ID=0x%02X)", (unsigned)id);
        return ESP_FAIL;
    }
    max_write(REG_MODE_CONFIG, 0x40);          /* reset */
    vTaskDelay(pdMS_TO_TICKS(100));
    max_write(REG_FIFO_CONFIG, 0x5F);          /* trung binh 4, rollover, almost-full 15 */
    /* SPO2_CONFIG: bit[6:5]=01 ADC 4096 nA, bit[4:2]=001 => 100 sps, bit[1:0]=11 => 411 us (18 bit).
     * 100 sps / trung binh 4 = 25 mau/giay, khop PPG_FS_HZ. */
    max_write(REG_SPO2_CONFIG, 0x27);
    max_write(REG_LED1_PA, 0x3C);              /* Red ~12 mA */
    max_write(REG_LED2_PA, 0x3C);              /* IR  ~12 mA */
    max_write(REG_FIFO_WR_PTR, 0x00);
    max_write(REG_OVF_COUNTER, 0x00);
    max_write(REG_FIFO_RD_PTR, 0x00);
    max_write(REG_MODE_CONFIG, 0x03);          /* che do SpO2: Red + IR */
    return ESP_OK;
}

/* Doc cac mau co trong FIFO. Tra ve so mau, hoac -1 neu loi. */
static int max_read_samples(uint32_t *red, uint32_t *ir, int max_n)
{
    uint8_t p[3];
    if (max_read_reg(REG_FIFO_WR_PTR, p, 3) != ESP_OK) return -1;
    int n = (p[0] - p[2]) & 0x1F;
    if (p[1] != 0) n = 32;                      /* tran FIFO */
    if (n > max_n) n = max_n;
    if (n <= 0) return 0;

    uint8_t buf[6 * 32];
    if (max_read_reg(REG_FIFO_DATA, buf, 6 * n) != ESP_OK) return -1;
    for (int k = 0; k < n; k++) {
        const uint8_t *b = &buf[6 * k];
        red[k] = (((uint32_t)b[0] << 16) | ((uint32_t)b[1] << 8) | b[2]) & 0x3FFFF;
        ir[k]  = (((uint32_t)b[3] << 16) | ((uint32_t)b[4] << 8) | b[5]) & 0x3FFFF;
    }
    return n;
}

/* =================== OLED 128x64 (I2C) =================== */
#if defined(CONFIG_HRSPO2_OLED_SH1106)
/* SH1106 (thuong gap o man 1,3"): RAM 132 cot (datasheet SH1106 V2.3, Sino Wealth). Man 128 cot
 * thuong duoc noi tu cot 2 nen lech 2 cot (theo cach noi cua module, datasheet khong ghi).
 * Datasheet trang 19: "Don't use any commands not mentioned above" => khong gui 0x8D (charge pump)
 * va 0x20 (addressing mode) cua SSD1306. Thay bang 0xAD,0x8B: bat bo DC-DC (trang 22).
 * 0xD9,0x22 va 0xDB,0x35 la gia tri mac dinh khi bat nguon (trang 26, 27). */
#define OLED_COT_DAU 2
static const uint8_t k_oled_init[] = {
    0xAE, 0xD5,0x80, 0xA8,0x3F, 0xD3,0x00, 0x40, 0xAD,0x8B,
    0xA1, 0xC8, 0xDA,0x12, 0x81,0xCF, 0xD9,0x22, 0xDB,0x35,
    0xA4, 0xA6, 0xAF
};
#else
/* SSD1306 (mac dinh, man 0,96"): chuoi khoi tao giu nguyen nhu ban main_fixed.c.
 * 0x8D,0x14: bat charge pump; 0x20,0x02: page addressing (datasheet SSD1306 Rev 1.1, Solomon Systech). */
#define OLED_COT_DAU 0
static const uint8_t k_oled_init[] = {
    0xAE, 0xD5,0x80, 0xA8,0x3F, 0xD3,0x00, 0x40, 0x8D,0x14,
    0x20,0x02,              /* page addressing */
    0xA1, 0xC8, 0xDA,0x12, 0x81,0xCF, 0xD9,0xF1, 0xDB,0x40,
    0xA4, 0xA6, 0xAF
};
#endif

/* Font 5x7, ky tu tu 0x20 (space) den 'z' */
static const uint8_t font5x7[] = {
    0x00,0x00,0x00,0x00,0x00, 0x00,0x00,0x5F,0x00,0x00, 0x00,0x07,0x00,0x07,0x00, 0x14,0x7F,0x14,0x7F,0x14,
    0x24,0x2A,0x7F,0x2A,0x12, 0x23,0x13,0x08,0x64,0x62, 0x36,0x49,0x55,0x22,0x50, 0x00,0x05,0x03,0x00,0x00,
    0x00,0x1C,0x22,0x41,0x00, 0x00,0x41,0x22,0x1C,0x00, 0x14,0x08,0x3E,0x08,0x14, 0x08,0x08,0x3E,0x08,0x08,
    0x00,0x50,0x30,0x00,0x00, 0x08,0x08,0x08,0x08,0x08, 0x00,0x60,0x60,0x00,0x00, 0x20,0x10,0x08,0x04,0x02,
    0x3E,0x51,0x49,0x45,0x3E, 0x00,0x42,0x7F,0x40,0x00, 0x42,0x61,0x51,0x49,0x46, 0x21,0x41,0x45,0x4B,0x31,
    0x18,0x14,0x12,0x7F,0x10, 0x27,0x45,0x45,0x45,0x39, 0x3C,0x4A,0x49,0x49,0x30, 0x01,0x71,0x09,0x05,0x03,
    0x36,0x49,0x49,0x49,0x36, 0x06,0x49,0x49,0x29,0x1E, 0x00,0x36,0x36,0x00,0x00, 0x00,0x56,0x36,0x00,0x00,
    0x08,0x14,0x22,0x41,0x00, 0x14,0x14,0x14,0x14,0x14, 0x00,0x41,0x22,0x14,0x08, 0x02,0x01,0x51,0x09,0x06,
    0x32,0x49,0x79,0x41,0x3E, 0x7E,0x11,0x11,0x11,0x7E, 0x7F,0x49,0x49,0x49,0x36, 0x3E,0x41,0x41,0x41,0x22,
    0x7F,0x41,0x41,0x22,0x1C, 0x7F,0x49,0x49,0x49,0x41, 0x7F,0x09,0x09,0x09,0x01, 0x3E,0x41,0x49,0x49,0x7A,
    0x7F,0x08,0x08,0x08,0x7F, 0x00,0x41,0x7F,0x41,0x00, 0x20,0x40,0x41,0x3F,0x01, 0x7F,0x08,0x14,0x22,0x41,
    0x7F,0x40,0x40,0x40,0x40, 0x7F,0x02,0x0C,0x02,0x7F, 0x7F,0x04,0x08,0x10,0x7F, 0x3E,0x41,0x41,0x41,0x3E,
    0x7F,0x09,0x09,0x09,0x06, 0x3E,0x41,0x51,0x21,0x5E, 0x7F,0x09,0x19,0x29,0x46, 0x46,0x49,0x49,0x49,0x31,
    0x01,0x01,0x7F,0x01,0x01, 0x3F,0x40,0x40,0x40,0x3F, 0x1F,0x20,0x40,0x20,0x1F, 0x3F,0x40,0x38,0x40,0x3F,
    0x63,0x14,0x08,0x14,0x63, 0x07,0x08,0x70,0x08,0x07, 0x61,0x51,0x49,0x45,0x43, 0x00,0x7F,0x41,0x41,0x00,
    0x02,0x04,0x08,0x10,0x20, 0x00,0x41,0x41,0x7F,0x00, 0x04,0x02,0x01,0x02,0x04, 0x40,0x40,0x40,0x40,0x40,
    0x00,0x01,0x02,0x04,0x00, 0x20,0x54,0x54,0x54,0x78, 0x7F,0x48,0x44,0x44,0x38, 0x38,0x44,0x44,0x44,0x20,
    0x38,0x44,0x44,0x48,0x7F, 0x38,0x54,0x54,0x54,0x18, 0x08,0x7E,0x09,0x01,0x02, 0x0C,0x52,0x52,0x52,0x3E,
    0x7F,0x08,0x04,0x04,0x78, 0x00,0x44,0x7D,0x40,0x00, 0x20,0x40,0x44,0x3D,0x00, 0x7F,0x10,0x28,0x44,0x00,
    0x00,0x41,0x7F,0x40,0x00, 0x7C,0x04,0x18,0x04,0x78, 0x7C,0x08,0x04,0x04,0x78, 0x38,0x44,0x44,0x44,0x38,
    0x7C,0x14,0x14,0x14,0x08, 0x08,0x14,0x14,0x18,0x7C, 0x7C,0x08,0x04,0x04,0x08, 0x48,0x54,0x54,0x54,0x20,
    0x04,0x3F,0x44,0x40,0x20, 0x3C,0x40,0x40,0x20,0x7C, 0x1C,0x20,0x40,0x20,0x1C, 0x3C,0x40,0x30,0x40,0x3C,
    0x44,0x28,0x10,0x28,0x44, 0x0C,0x50,0x50,0x50,0x3C, 0x44,0x64,0x54,0x4C,0x44,
};

static void oled_cmd(uint8_t c)
{
    uint8_t b[2] = {0x00, c};                  /* byte dieu khien 0x00: theo sau la lenh */
    i2c_master_transmit(s_oled, b, 2, 50);
}

/* Ghi 128 byte du lieu vao 1 page (8 dong diem) */
static void oled_page(uint8_t page, const uint8_t *data)
{
    oled_cmd(0xB0 | page);
    oled_cmd(0x00 | (OLED_COT_DAU & 0x0F));    /* 4 bit thap cua cot bat dau */
    oled_cmd(0x10 | (OLED_COT_DAU >> 4));      /* 4 bit cao cua cot bat dau */
    uint8_t buf[129];
    buf[0] = 0x40;                             /* byte dieu khien 0x40: theo sau la du lieu hien thi */
    memcpy(&buf[1], data, 128);
    i2c_master_transmit(s_oled, buf, 129, 100);
}

static void oled_init(void)
{
    if (!s_oled) return;
    vTaskDelay(pdMS_TO_TICKS(100));
    for (size_t i = 0; i < sizeof k_oled_init; i++) oled_cmd(k_oled_init[i]);

    uint8_t zero[128] = {0};
    for (uint8_t p = 0; p < 8; p++) oled_page(p, zero);
}

/* In 1 dong (toi da 16 ky tu), chieu cao gap doi. row 0 hoac 1 */
static void oled_row(int row, const char *s)
{
    if (!s_oled) return;
    uint8_t lo[128] = {0}, hi[128] = {0};
    int x = 0;
    for (int i = 0; i < 16 && s[i]; i++) {
        int c = (uint8_t)s[i];
        if (c < 32 || c > 'z') c = ' ';
        for (int col = 0; col < 5; col++) {
            uint8_t g = font5x7[(c - 32) * 5 + col];
            uint16_t e = 0;
            for (int b = 0; b < 7; b++) if (g & (1 << b)) e |= (3 << (2 * b));
            lo[x] = e & 0xFF;
            hi[x] = e >> 8;
            x++;
        }
        x++;   /* khoang trang giua 2 ky tu */
    }
    uint8_t p = row ? 4 : 1;
    oled_page(p, lo);
    oled_page(p + 1, hi);
}

/* =================== In CSV qua Serial =================== */
#if defined(CONFIG_HRSPO2_CSV_OUTPUT)
/* Moi lan tinh (~1 giay) in 1 dong, bat dau bang "CSV," de loc khoi cac dong log khac.
 * hr_bpm, spo2_pct, R: ket qua cua lan tinh nay (cua so 6 giay), CHUA lam muot; 0 = chua co so.
 * Man hinh hien so DA lam muot (0,7 cu + 0,3 moi) nen co the lech nhe so voi cot nay.
 * ir, red: mau moi nhat cua cam bien. */
static void csv_tieu_de(void)
{
    printf("CSV,t_s,ngon_tay,hr_bpm,spo2_pct,R,ir,red\n");
}

static void csv_dong(const ppg_result_t *res, float ir, float red)
{
    char hr[16], sp[16], rr[16];
    unsigned long ms = (unsigned long)xTaskGetTickCount() * (unsigned long)portTICK_PERIOD_MS;
    so_thap_phan(hr, sizeof hr, res->hr_ok ? res->hr : 0.0f, 1);
    so_thap_phan(sp, sizeof sp, res->spo2_ok ? res->spo2 : 0.0f, 1);
    so_thap_phan(rr, sizeof rr, res->r, 3);
    printf("CSV,%lu.%lu,%d,%s,%s,%s,%ld,%ld\n", ms / 1000, (ms % 1000) / 100, res->finger ? 1 : 0,
           hr, sp, rr, (long)ir, (long)red);
}
#endif

/* =================== I2C / main =================== */
static void i2c_setup(void)
{
    i2c_master_bus_config_t bus_cfg = {
        .i2c_port = I2C_CONG,
        .sda_io_num = I2C_SDA_IO,
        .scl_io_num = I2C_SCL_IO,
        .clk_source = I2C_CLK_SRC_DEFAULT,
        .glitch_ignore_cnt = 7,
        .flags.enable_internal_pullup = true,
    };
    ESP_ERROR_CHECK(i2c_new_master_bus(&bus_cfg, &s_bus));

    i2c_device_config_t max_cfg = {
        .dev_addr_length = I2C_ADDR_BIT_LEN_7,
        .device_address = MAX_ADDR,
        .scl_speed_hz = 400000,
    };
    ESP_ERROR_CHECK(i2c_master_bus_add_device(s_bus, &max_cfg, &s_max));

    /* Quet toan bo dia chi I2C, lay thiet bi dau tien khac MAX30102 lam man hinh OLED */
    uint8_t oled_addr = 0;
    for (uint8_t a = 0x08; a < 0x78; a++) {
        if (i2c_master_probe(s_bus, a, 50) == ESP_OK) {
            ESP_LOGI(TAG, "Thay thiet bi I2C o 0x%02X", (unsigned)a);
            if (a != MAX_ADDR && !oled_addr) oled_addr = a;
        }
    }

    if (oled_addr) {
        i2c_device_config_t oled_cfg = {
            .dev_addr_length = I2C_ADDR_BIT_LEN_7,
            .device_address = oled_addr,
            .scl_speed_hz = 100000,            /* OLED chay 100 kHz cho on dinh */
        };
        ESP_ERROR_CHECK(i2c_master_bus_add_device(s_bus, &oled_cfg, &s_oled));
        ESP_LOGI(TAG, "OLED o dia chi 0x%02X", (unsigned)oled_addr);
    } else {
        ESP_LOGW(TAG, "Khong thay OLED (thuong 0x3C/0x3D), chi in ra Serial");
    }
}

void app_main(void)
{
    i2c_setup();
    oled_init();
    oled_row(0, "HR + SpO2 STEM");
    oled_row(1, "Chi hoc tap");
    vTaskDelay(pdMS_TO_TICKS(2000));

    if (max_init() != ESP_OK) {
        oled_row(0, "Loi MAX30102!");
        oled_row(1, "Kiem tra day");
        return;
    }
    oled_row(0, "Dat ngon tay vao");
    oled_row(1, "cam bien...");
#if defined(CONFIG_HRSPO2_CSV_OUTPUT)
    csv_tieu_de();
#endif

    static float ir_w[PPG_WIN_LEN], red_w[PPG_WIN_LEN];
    int filled = 0, newcnt = 0;
    float hr_avg = 0, spo2_avg = 0;
    bool have = false;
    char l0[32], l1[32], so1[16], so2[16];

    while (1) {
        uint32_t r[32], ir[32];
        int n = max_read_samples(r, ir, 32);
        for (int k = 0; k < n; k++) {
            if (filled < PPG_WIN_LEN) {
                ir_w[filled] = (float)ir[k];
                red_w[filled] = (float)r[k];
                filled++;
            } else {
                memmove(ir_w, ir_w + 1, (PPG_WIN_LEN - 1) * sizeof(float));
                memmove(red_w, red_w + 1, (PPG_WIN_LEN - 1) * sizeof(float));
                ir_w[PPG_WIN_LEN - 1] = (float)ir[k];
                red_w[PPG_WIN_LEN - 1] = (float)r[k];
            }
            newcnt++;
        }

        if (filled >= PPG_WIN_LEN && newcnt >= PPG_STEP) {
            newcnt = 0;
            ppg_result_t res = ppg_analyze(ir_w, red_w);
#if defined(CONFIG_HRSPO2_CSV_OUTPUT)
            csv_dong(&res, ir_w[PPG_WIN_LEN - 1], red_w[PPG_WIN_LEN - 1]);
#endif

            if (!res.finger) {
                have = false; hr_avg = 0; spo2_avg = 0;
                oled_row(0, "Dat ngon tay vao");
                oled_row(1, "cam bien...");
                ESP_LOGI(TAG, "Chua co ngon tay (IR=%ld)", (long)ir_w[PPG_WIN_LEN - 1]);
            } else {
                if (res.hr_ok)   hr_avg   = have && hr_avg   > 0 ? 0.7f * hr_avg   + 0.3f * res.hr   : res.hr;
                if (res.spo2_ok) spo2_avg = have && spo2_avg > 0 ? 0.7f * spo2_avg + 0.3f * res.spo2 : res.spo2;
                if (res.hr_ok || res.spo2_ok) have = true;

                so_thap_phan(so1, sizeof so1, hr_avg, 1);
                so_thap_phan(so2, sizeof so2, spo2_avg, 1);
                if (hr_avg > 0)   snprintf(l0, sizeof l0, "HR:%s bpm", so1);
                else              snprintf(l0, sizeof l0, "HR:-- bpm");
                if (spo2_avg > 0) snprintf(l1, sizeof l1, "SpO2:%s %%", so2);
                else              snprintf(l1, sizeof l1, "SpO2:--");

                oled_row(0, l0);
                oled_row(1, l1);
                ESP_LOGI(TAG, "HR=%s SpO2=%s | IR=%ld RED=%ld", so1, so2,
                         (long)ir_w[PPG_WIN_LEN - 1], (long)red_w[PPG_WIN_LEN - 1]);
            }
        }
        vTaskDelay(pdMS_TO_TICKS(100));
    }
}
