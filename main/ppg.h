#pragma once
#include <stdbool.h>

#define PPG_FS_HZ          25       
#define PPG_WIN_LEN        150       
#define PPG_STEP           25       
#define PPG_FINGER_IR_MIN  30000.0f  
#define PPG_MIN_PEAK_DIST  8         

typedef struct {
    bool  finger;    /* co ngon tay tren cam bien */
    bool  hr_ok;     /* hr hop le (40-180 bpm) */
    float hr;        /* nhip tim, bpm */
    bool  spo2_ok;   /* spo2 hop le */
    float spo2;      /* SpO2 uoc luong, % (cong thuc xap xi, chua hieu chuan) */
    float r;         /* ti so R = (AC/DC do) / (AC/DC hong ngoai); 0 neu chua tinh duoc */
} ppg_result_t;

/* ir, red: PPG_WIN_LEN mau lien tiep (mau cu nhat o dau mang). */
ppg_result_t ppg_analyze(const float *ir, const float *red);
