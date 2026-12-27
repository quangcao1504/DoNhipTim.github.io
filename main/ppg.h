/* Thuat toan uoc luong nhip tim (HR) va SpO2 tu tin hieu PPG cua MAX30102.
 * CHI DUNG CHO HOC TAP, KHONG dung de chan doan y te.
 *
 * C thuan, khong phu thuoc ESP-IDF, nen chay duoc tren may tinh de kiem thu (xem test/).
 * Thuat toan chep nguyen van tu ban main_fixed.c cua nhom; chi doi ten co tien to ppg_/PPG_
 * va tra them ti so R. Test TF-5 chung minh ket qua giong het ban goc. */
#pragma once
#include <stdbool.h>

#define PPG_FS_HZ          25        /* 100 mau/giay, cam bien trung binh 4 mau => 25 mau/giay */
#define PPG_WIN_LEN        150       /* cua so 6 giay */
#define PPG_STEP           25        /* tinh lai moi 25 mau moi (~1 giay) */
#define PPG_FINGER_IR_MIN  30000.0f  /* IR trung binh duoi nguong nay => chua dat ngon tay */
#define PPG_MIN_PEAK_DIST  8         /* ~0.32 s giua hai dinh => toi da ~187 bpm */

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
