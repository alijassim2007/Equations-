/* فك الفيديو داخل التطبيق: للبلازمات اللي بيها قطعة فيديو وحدة وما بيها برنامج فك.
   يستعمل FFmpeg (LGPL 2.1) بدون تغيير: h264 و hevc بس. */
#include <jni.h>
#include <stdlib.h>
#include <string.h>
#include <pthread.h>
#include "libavcodec/avcodec.h"
#include "libavutil/pixdesc.h"
typedef struct ANativeWindow ANativeWindow;
typedef struct { int32_t left, top, right, bottom; } ARect;
typedef struct { int32_t width, height, stride, format; void *bits; uint32_t reserved[6]; } ANativeWindow_Buffer;
ANativeWindow *ANativeWindow_fromSurface(JNIEnv *, jobject); void ANativeWindow_release(ANativeWindow *);
int32_t ANativeWindow_setBuffersGeometry(ANativeWindow *, int32_t, int32_t, int32_t);
int32_t ANativeWindow_lock(ANativeWindow *, ANativeWindow_Buffer *, ARect *); int32_t ANativeWindow_unlockAndPost(ANativeWindow *);
typedef struct { AVCodecContext *c; AVPacket *p; AVFrame *f, *g; uint8_t *buf; int cap, has; ANativeWindow *win; int ww, wh; } D;
static pthread_mutex_t mu = PTHREAD_MUTEX_INITIALIZER;
static inline uint8_t cl(int v) { return v < 0 ? 0 : v > 255 ? 255 : v; }
/* سطر واحد YUV420 إلى RGBX */
static void row(uint8_t *restrict o, const uint8_t *restrict y, const uint8_t *restrict u, const uint8_t *restrict v, int w, int full, int st) {
    int yo = full ? 0 : 16, ym = full ? 64 : 75, rv = full ? 90 : 102, gu = full ? 22 : 25, gv = full ? 46 : 52, bu = full ? 113 : 129;
    if (st == 1) for (int i = 0; i < w / 2; i++) {
        int U = u[i] - 128, V = v[i] - 128, r = rv * V + 32, g = -gu * U - gv * V + 32, b = bu * U + 32, a = (y[2 * i] - yo) * ym, c = (y[2 * i + 1] - yo) * ym;
        o[8 * i] = cl((a + r) >> 6); o[8 * i + 1] = cl((a + g) >> 6); o[8 * i + 2] = cl((a + b) >> 6); o[8 * i + 3] = 255;
        o[8 * i + 4] = cl((c + r) >> 6); o[8 * i + 5] = cl((c + g) >> 6); o[8 * i + 6] = cl((c + b) >> 6); o[8 * i + 7] = 255;
    } else for (int i = 0; i < w; i++) {
        int x = i * st, U = u[x >> 1] - 128, V = v[x >> 1] - 128, a = (y[x] - yo) * ym;
        o[4 * i] = cl((a + rv * V + 32) >> 6); o[4 * i + 1] = cl((a - gu * U - gv * V + 32) >> 6); o[4 * i + 2] = cl((a + bu * U + 32) >> 6); o[4 * i + 3] = 255;
    }
}
static void paint(AVFrame *f, uint8_t *o, int stride, int w, int h, int st) {
    int full = f->color_range == AVCOL_RANGE_JPEG || f->format == AV_PIX_FMT_YUVJ420P;
    for (int i = 0; i < h; i++) { int y = i * st; row(o + (size_t)i * stride, f->data[0] + (ptrdiff_t)y * f->linesize[0], f->data[1] + (ptrdiff_t)(y >> 1) * f->linesize[1], f->data[2] + (ptrdiff_t)(y >> 1) * f->linesize[2], w, full, st); }
}
#define J(r, n) JNIEXPORT r JNICALL Java_com_alijassim_remote_Dec_##n
J(jlong, open0)(JNIEnv *e, jclass k, jboolean hevc) {
    D *d = calloc(1, sizeof *d); if (!d) return 0; av_log_set_level(AV_LOG_QUIET); pthread_mutex_lock(&mu);
    const AVCodec *a = avcodec_find_decoder(hevc ? AV_CODEC_ID_HEVC : AV_CODEC_ID_H264); d->c = a ? avcodec_alloc_context3(a) : 0; int ok = 0;
    if (d->c) { d->c->thread_count = 1; d->c->flags |= AV_CODEC_FLAG_LOW_DELAY; d->c->flags2 |= AV_CODEC_FLAG2_FAST; d->c->max_pixels = 4096 * 2304; ok = avcodec_open2(d->c, a, 0) == 0; }
    pthread_mutex_unlock(&mu); d->p = av_packet_alloc(); d->f = av_frame_alloc(); d->g = av_frame_alloc();
    if (!ok || !d->p || !d->f || !d->g) { avcodec_free_context(&d->c); av_packet_free(&d->p); av_frame_free(&d->f); av_frame_free(&d->g); free(d); return 0; } return (jlong)(intptr_t)d; }
/* تخفيف الحمل: 0 كامل، 1 بدون تنعيم الحواف، 2 نترك الصور اللي ما يعتمد عليها غيرها هم */
J(void, light0)(JNIEnv *e, jclass k, jlong h, jint l) { D *d = (D *)(intptr_t)h; d->c->skip_loop_filter = l > 0 ? AVDISCARD_ALL : AVDISCARD_DEFAULT; d->c->skip_frame = l > 1 ? AVDISCARD_NONREF : AVDISCARD_DEFAULT; }
J(jint, feed0)(JNIEnv *e, jclass k, jlong h, jbyteArray b) {
    D *d = (D *)(intptr_t)h; int n = (*e)->GetArrayLength(e, b), got = 0; if (n <= 0 || n > 16000000) return -1;
    if (d->cap < n + AV_INPUT_BUFFER_PADDING_SIZE) { free(d->buf); d->cap = n + n / 2 + AV_INPUT_BUFFER_PADDING_SIZE; d->buf = malloc(d->cap); if (!d->buf) { d->cap = 0; return -1; } }
    (*e)->GetByteArrayRegion(e, b, 0, n, (jbyte *)d->buf); memset(d->buf + n, 0, AV_INPUT_BUFFER_PADDING_SIZE); av_packet_unref(d->p); d->p->data = d->buf; d->p->size = n;
    int r = avcodec_send_packet(d->c, d->p); d->p->data = 0; d->p->size = 0;
    while (avcodec_receive_frame(d->c, d->g) == 0) { if (d->g->format == AV_PIX_FMT_YUV420P || d->g->format == AV_PIX_FMT_YUVJ420P) { AVFrame *t = d->f; d->f = d->g; d->g = t; d->has = 1; got++; } av_frame_unref(d->g); }
    return got ? got : r < 0 ? -2 : 0; }
J(jint, size0)(JNIEnv *e, jclass k, jlong h) { D *d = (D *)(intptr_t)h; return d->has ? d->f->width << 16 | d->f->height : 0; }
static int step(D *d, int max) { int s = 1; while (max > 0 && d->f->width / s > max && s < 4) s *= 2; return s; }
J(jint, draw0)(JNIEnv *e, jclass k, jlong h, jobject sf, jint max) {
    D *d = (D *)(intptr_t)h; if (!d->has) return -1; int s = step(d, max), w = d->f->width / s & ~1, hh = d->f->height / s & ~1; ANativeWindow *n = ANativeWindow_fromSurface(e, sf); if (!n) return -2; int r = -3; ANativeWindow_Buffer b;
    if (ANativeWindow_setBuffersGeometry(n, w, hh, 2) == 0 && ANativeWindow_lock(n, &b, 0) == 0) { int W = b.width < w ? b.width : w, H = b.height < hh ? b.height : hh; paint(d->f, b.bits, b.stride * 4, W & ~1, H, s); r = ANativeWindow_unlockAndPost(n); }
    ANativeWindow_release(n); return r; }
/* للتجربة والصور: بكسلات داخل مصفوفة */
J(jint, pixels0)(JNIEnv *e, jclass k, jlong h, jintArray a, jint max) {
    D *d = (D *)(intptr_t)h; if (!d->has) return 0; int s = step(d, max), w = d->f->width / s & ~1, hh = d->f->height / s & ~1; if ((*e)->GetArrayLength(e, a) < w * hh) return 0;
    uint8_t *o = (*e)->GetPrimitiveArrayCritical(e, a, 0); if (!o) return 0; paint(d->f, o, w * 4, w, hh, s); for (int i = 0; i < w * hh; i++) { uint8_t t = o[4 * i]; o[4 * i] = o[4 * i + 2]; o[4 * i + 2] = t; } (*e)->ReleasePrimitiveArrayCritical(e, a, o, 0); return w << 16 | hh; }
J(void, close0)(JNIEnv *e, jclass k, jlong h) { D *d = (D *)(intptr_t)h; if (!d) return; avcodec_free_context(&d->c); av_packet_free(&d->p); av_frame_free(&d->f); av_frame_free(&d->g); free(d->buf); free(d); }
