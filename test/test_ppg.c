/* Kiem thu thuat toan HR/SpO2 tren may tinh (khong can ESP32).
 * Chay: python test/run_tests.py  (tu thu muc code/hr_spo2)
 *
 * Nguong dat CHOT TRUOC khi chay (khong sua sau khi thay ket qua):
 *   TF-1 HR    : song sin 60/90/120 bpm x 5 pha, |HR do - HR dung| <= 2 bpm
 *   TF-2 SpO2  : R biet truoc, |SpO2 do - min(100, 110 - 25R)| <= 0.5; R = 1.7 -> khong bao SpO2
 *   TF-3       : chua dat ngon tay (IR trung binh 20000 < 30000) -> finger = false
 *   TF-4       : tin hieu phang -> finger = true, khong bao HR, khong bao SpO2
 *   TF-5       : ban tach ppg.c cho ket qua giong ban goc main_fixed.c (200 tin hieu ngau nhien)
 *   TF-INFO    : (khong tinh dat/khong dat) xung giong PPG that, co song phu va nhieu */
#include <math.h>
#include <stdarg.h>
#include <stdio.h>
#include "ppg.h"

/* Ban goc de so sanh (TF-5): dua nguyen file test/ban_goc/main_fixed.c vao day
 * (ban chuong trinh cu cua nhom, truoc khi tach thuat toan ra ppg.c).
 * Ham analyze() trong do la ham static nen chi goi duoc khi #include. */
#include "ban_goc/main_fixed.c"

#ifndef M_PI
#define M_PI 3.14159265358979323846
#endif

static int g_so_loi = 0, g_so_kiem = 0;

static void kiem(int dat, const char *ma, const char *fmt, ...) __attribute__((format(printf, 3, 4)));
static void kiem(int dat, const char *ma, const char *fmt, ...)
{
    va_list ap;
    g_so_kiem++;
    if (!dat) g_so_loi++;
    printf("[%s] %s: ", dat ? "DAT" : "LOI", ma);
    va_start(ap, fmt);
    vprintf(fmt, ap);
    va_end(ap);
    printf("\n");
}

/* So ngau nhien co dinh hat giong: lan chay nao cung ra cung day so */
static unsigned long g_hat = 20261210UL;
static double ngau_nhien(void)                  /* 0 <= x < 1 */
{
    g_hat = g_hat * 1103515245UL + 12345UL;
    return (double)((g_hat >> 16) & 0x7FFF) / 32768.0;
}
static double gauss(void)
{
    double u1 = ngau_nhien() + 1e-12, u2 = ngau_nhien();
    return sqrt(-2.0 * log(u1)) * cos(2.0 * M_PI * u2);
}

/* Song sin: IR = DC_ir * (1 + a*sin(...)); kenh do co bien do tuong doi R*a,
 * nen ti so (AC/DC do) / (AC/DC hong ngoai) dung bang R. */
static void tao_sin(float *ir, float *red, double bpm, double pha, double dc_ir, double dc_red,
                    double a, double R, double nhieu)
{
    for (int n = 0; n < PPG_WIN_LEN; n++) {
        double t = (double)n / PPG_FS_HZ;
        double s = sin(2.0 * M_PI * bpm / 60.0 * t + pha);
        ir[n]  = (float)(dc_ir  * (1.0 + a * s     + nhieu * a * gauss()));
        red[n] = (float)(dc_red * (1.0 + R * a * s + nhieu * R * a * gauss()));
    }
}

/* Xung giong PPG that: dinh chinh + song phu (dicrotic) tre 'tre' giay sau dinh chinh */
static double xung_ppg(double t, double chu_ky, double tre)
{
    double p = fmod(t, chu_ky);
    return exp(-pow((p - 0.15) / 0.07, 2.0)) + 0.45 * exp(-pow((p - 0.15 - tre) / 0.09, 2.0));
}

static void tao_ppg(float *ir, float *red, double bpm, double tre, double nhieu)
{
    double chu_ky = 60.0 / bpm;
    for (int n = 0; n < PPG_WIN_LEN; n++) {
        double t = (double)n / PPG_FS_HZ + 0.37;
        double s = xung_ppg(t, chu_ky, tre);
        ir[n]  = (float)(100000.0 * (1.0 + 0.01  * (s + nhieu * gauss())));
        red[n] = (float)(80000.0  * (1.0 + 0.006 * (s + nhieu * gauss())));
    }
}

int main(void)
{
    static float ir[PPG_WIN_LEN], red[PPG_WIN_LEN];
    ppg_result_t r;

    printf("== TF-1: nhip tim tu song sin ==\n");
    const double nhip[] = {60, 90, 120};
    for (int i = 0; i < 3; i++) {
        for (int k = 0; k < 5; k++) {
            double pha = 0.7 * k;
            tao_sin(ir, red, nhip[i], pha, 100000, 80000, 0.01, 0.6, 0.0);
            r = ppg_analyze(ir, red);
            kiem(r.finger && r.hr_ok && fabs(r.hr - nhip[i]) <= 2.0, "TF-1",
                 "dung %.0f bpm, pha %.1f -> do %.2f bpm (hr_ok=%d)", nhip[i], pha, r.hr, r.hr_ok);
        }
    }

    printf("== TF-2: SpO2 tu ti so R ==\n");
    const double cac_R[] = {0.3, 0.5, 0.8, 1.0, 1.4};
    for (int i = 0; i < 5; i++) {
        double R = cac_R[i], mong = 110.0 - 25.0 * R;
        if (mong > 100.0) mong = 100.0;
        tao_sin(ir, red, 75, 0.3, 100000, 80000, 0.01, R, 0.0);
        r = ppg_analyze(ir, red);
        kiem(r.spo2_ok && fabs(r.spo2 - mong) <= 0.5, "TF-2",
             "R = %.2f -> mong %.2f %%, do %.2f %% (R do = %.3f)", R, mong, r.spo2, r.r);
    }
    tao_sin(ir, red, 75, 0.3, 100000, 80000, 0.01, 1.7, 0.0);
    r = ppg_analyze(ir, red);
    kiem(!r.spo2_ok, "TF-2", "R = 1.70 (ngoai khoang 0.2-1.6) -> khong bao SpO2 (spo2_ok=%d)", r.spo2_ok);

    printf("== TF-3: chua dat ngon tay ==\n");
    tao_sin(ir, red, 75, 0.0, 20000, 16000, 0.01, 0.6, 0.0);
    r = ppg_analyze(ir, red);
    kiem(!r.finger && !r.hr_ok && !r.spo2_ok, "TF-3",
         "IR trung binh 20000 -> finger=%d hr_ok=%d spo2_ok=%d", r.finger, r.hr_ok, r.spo2_ok);

    printf("== TF-4: tin hieu phang (co ngon tay, khong co mach) ==\n");
    tao_sin(ir, red, 75, 0.0, 100000, 80000, 0.0, 0.6, 0.0);
    r = ppg_analyze(ir, red);
    kiem(r.finger && !r.hr_ok && !r.spo2_ok, "TF-4",
         "finger=%d hr_ok=%d spo2_ok=%d", r.finger, r.hr_ok, r.spo2_ok);

    printf("== TF-5: ban tach giong ban goc (200 tin hieu ngau nhien) ==\n");
    int khac = 0;
    for (int i = 0; i < 200; i++) {
        double bpm = 40 + 140 * ngau_nhien(), pha = 2 * M_PI * ngau_nhien();
        double dc_ir = 15000 + 185000 * ngau_nhien(), dc_red = dc_ir * (0.5 + 0.7 * ngau_nhien());
        double a = 0.03 * ngau_nhien(), R = 0.2 + 1.6 * ngau_nhien(), nh = 0.3 * ngau_nhien();
        tao_sin(ir, red, bpm, pha, dc_ir, dc_red, a, R, nh);
        result_t g = analyze(ir, red);            /* ban goc (main_fixed.c) */
        r = ppg_analyze(ir, red);                 /* ban tach (ppg.c) */
        int giong = g.finger == r.finger && g.hr_ok == r.hr_ok && g.spo2_ok == r.spo2_ok &&
                    fabsf(g.hr - r.hr) <= 1e-3f && fabsf(g.spo2 - r.spo2) <= 1e-3f;
        if (!giong && ++khac <= 5)
            printf("   khac o mau %d: goc (%d,%d,%.4f,%d,%.4f) tach (%d,%d,%.4f,%d,%.4f)\n", i,
                   g.finger, g.hr_ok, g.hr, g.spo2_ok, g.spo2, r.finger, r.hr_ok, r.hr, r.spo2_ok, r.spo2);
    }
    kiem(khac == 0, "TF-5", "%d/200 tin hieu cho ket qua khac nhau", khac);

    printf("== TF-INFO (khong tinh dat/khong dat): xung giong PPG that ==\n");
    const double nhip2[] = {60, 75, 90, 120};
    const double tre[] = {0.30, 0.40};
    for (int i = 0; i < 4; i++)
        for (int j = 0; j < 2; j++) {
            tao_ppg(ir, red, nhip2[i], tre[j], 0.05);
            r = ppg_analyze(ir, red);
            printf("   dung %3.0f bpm, song phu tre %.2f s, nhieu 5%% -> %s %.1f bpm (lech %+.1f)\n",
                   nhip2[i], tre[j], r.hr_ok ? "do" : "KHONG BAO", r.hr, r.hr_ok ? r.hr - nhip2[i] : 0.0);
        }

    printf("\nTONG: %d/%d dat\n", g_so_kiem - g_so_loi, g_so_kiem);
    return g_so_loi ? 1 : 0;
}
