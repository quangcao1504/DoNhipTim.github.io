#include <math.h>
#include "ppg.h"

/* ac[i] = TB 4 mau (loc thap) - TB 25 mau (bo nen cham), i = 24..N-1 */
static void ppg_make_ac(const float *x, float *ac)
{
    for (int i = 24; i < PPG_WIN_LEN; i++) {
        float lp = 0, bl = 0;
        for (int k = 0; k < 4; k++)  lp += x[i - k];
        for (int k = 0; k < 25; k++) bl += x[i - k];
        ac[i] = lp / 4.0f - bl / 25.0f;
    }
}

ppg_result_t ppg_analyze(const float *ir, const float *red)
{
    ppg_result_t r = {0};
    float dc_ir = 0, dc_red = 0;
    for (int i = 0; i < PPG_WIN_LEN; i++) { dc_ir += ir[i]; dc_red += red[i]; }
    dc_ir /= PPG_WIN_LEN; dc_red /= PPG_WIN_LEN;

    if (dc_ir < PPG_FINGER_IR_MIN) return r;    /* chua dat ngon tay */
    r.finger = true;

    static float ac_ir[PPG_WIN_LEN], ac_red[PPG_WIN_LEN];
    ppg_make_ac(ir, ac_ir);
    ppg_make_ac(red, ac_red);

    float s_ir = 0, s_red = 0, max_ir = 0;
    int cnt = 0;
    for (int i = 24; i < PPG_WIN_LEN; i++) {
        s_ir  += ac_ir[i]  * ac_ir[i];
        s_red += ac_red[i] * ac_red[i];
        if (ac_ir[i] > max_ir) max_ir = ac_ir[i];
        cnt++;
    }
    float rms_ir = sqrtf(s_ir / cnt), rms_red = sqrtf(s_red / cnt);

    /* Bien do AC qua nho => khong co tin hieu mach */
    if (rms_ir / dc_ir < 0.0003f) return r;

    /* ---- HR: dem khoang cach giua cac dinh ---- */
    float thr = 0.35f * max_ir;
    int last = -1, nint = 0, sum = 0;
    for (int i = 25; i < PPG_WIN_LEN - 1; i++) {
        if (ac_ir[i] > thr && ac_ir[i] > ac_ir[i - 1] && ac_ir[i] >= ac_ir[i + 1]) {
            if (last >= 0 && (i - last) < PPG_MIN_PEAK_DIST) continue;
            if (last >= 0) { sum += (i - last); nint++; }
            last = i;
        }
    }
    if (nint >= 2) {
        float hr = 60.0f * PPG_FS_HZ / ((float)sum / nint);
        if (hr >= 40 && hr <= 180) { r.hr = hr; r.hr_ok = true; }
    }

    /* ---- SpO2: R = (ACred/DCred) / (ACir/DCir) ---- */
    float R = (rms_red / dc_red) / (rms_ir / dc_ir);
    r.r = R;                                   
    float spo2 = 110.0f - 25.0f * R;           /* cong thuc xap xi, can hieu chuan */
    if (R > 0.2f && R < 1.6f && spo2 > 70.0f) {
        r.spo2 = spo2 > 100.0f ? 100.0f : spo2;
        r.spo2_ok = true;
    }
    return r;
}
