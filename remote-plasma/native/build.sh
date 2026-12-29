# يبني librpdec.so للبلازما (32) وللموبايلات (64). يحتاج clang و lld، ورؤوس bionic و FFmpeg بـ /tmp/nd
set -e; N=/tmp/nd; H=/home/claude/app/native; B=$N/bionic/libc; JI=$(ls -d /usr/lib/jvm/java-21*/include | head -1); mkdir -p $N/stub
R32=$(ls /usr/lib/gcc-cross/arm-linux-gnueabi/*/libgcc.a|head -1); R64=$(ls /usr/lib/gcc-cross/aarch64-linux-gnu/*/libgcc.a|head -1)
python3 - <<'P'
import re
# مكتبات فارغة بأسماء النظام: للربط بس، والحقيقية موجودة بالجهاز. ناخذ اللي موجود من أندرويد 5 بس
def syms(f,arch):
    r=[]
    for l in open(f):
        m=re.match(r'\s+([A-Za-z_][\w]*);\s*(#.*)?$',l)
        if not m:continue
        t=m[2] or '';i=re.search(r'introduced=(\d+)',t);a=re.search(r'introduced-%s=(\d+)'%arch,t);v=int(a[1]) if a else int(i[1]) if i else 1
        ar=re.findall(r'(?<![-\w])(arm64|arm|x86_64|x86|riscv64|lp64|lp32)(?![-=\w])',t)
        if ar and arch not in ar and not('lp32' in ar and arch=='arm') and not('lp64' in ar and arch=='arm64'):continue
        if v<=21 and 'platform-only' not in t:r.append((m[1],'var' in t))
    return r
for arch in('arm','arm64'):
    for n,f in(('c','/tmp/nd/bionic/libc/libc.map.txt'),('m','/tmp/nd/bionic/libm/libm.map.txt')):
        with open(f'/tmp/nd/stub/{n}-{arch}.s','w') as o:
            seen=set()
            for s,v in syms(f,arch):
                if s in seen:continue
                seen.add(s);o.write(f'.globl {s}\n'+(f'.type {s},%object\n.data\n.balign 8\n{s}: .space 512\n.size {s},512\n.text\n' if v else f'.type {s},%function\n.text\n{s}: nop\n'))
P
printf '.text\n' > $N/stub/a.s; for s in fromSurface release setBuffersGeometry lock unlockAndPost; do printf ".globl ANativeWindow_$s\n.type ANativeWindow_$s,%%function\nANativeWindow_$s: nop\n" >> $N/stub/a.s; done
for A in arm arm64; do
  if [ $A = arm ]; then T=armv7a-linux-androideabi21; ABI=armeabi-v7a; K=asm-arm; F="-march=armv7-a -mfpu=neon -mfloat-abi=softfp -mthumb"; FA="--arch=arm --cpu=armv7-a --enable-neon --enable-thumb"; else T=aarch64-linux-android21; ABI=arm64-v8a; K=asm-arm64; F=""; FA="--arch=aarch64"; fi
  RT=$R64; [ $A = arm ] && RT=$R32; L=$N/lib-$A; mkdir -p $L; for x in c m; do clang -target $T $F -c $N/stub/$x-$A.s -o $L/$x.o; ld.lld -shared -soname lib$x.so -o $L/lib$x.so $L/$x.o; done; clang -target $T $F -c $N/stub/a.s -o $L/a.o; ld.lld -shared -soname libandroid.so -o $L/libandroid.so $L/a.o
  I="-nostdlibinc -isystem $B/include -isystem $B/kernel/uapi -isystem $B/kernel/uapi/$K -isystem $B/kernel/android/uapi -isystem $B/kernel/android/scsi"; O=$N/out-$A; rm -rf $O; mkdir -p $O; cd $O
  CC="clang -target $T $F $I -fPIC"; LD="-nostdlib -fuse-ld=lld -L$L -lc -lm -Wl,--entry=0"
  $N/ffmpeg/configure --target-os=android $FA --enable-cross-compile --cc="$CC" --as="$CC" --ld="$CC" --ar=llvm-ar --nm=llvm-nm --ranlib=llvm-ranlib --strip=llvm-strip --extra-ldflags="$LD" --disable-everything --enable-decoder=h264,hevc --disable-autodetect --enable-pic --disable-programs --disable-doc --disable-avformat --disable-avdevice --disable-avfilter --disable-swscale --disable-swresample --disable-debug --disable-iconv --disable-network --optflags=-O2 >conf.txt 2>&1 || { tail -20 conf.txt; tail -20 ffbuild/config.log; exit 1; }
  make -j3 libavcodec/libavcodec.a libavutil/libavutil.a >make.txt 2>&1 || { grep -E "error" make.txt | head -20; exit 1; }
  $CC -O3 -I$O -I$N/ffmpeg -idirafter $JI -idirafter $JI/linux -c $H/rpdec.c -o rpdec.o
  mkdir -p /home/claude/app/lib-native/$ABI; $CC -shared -nostdlib -fuse-ld=lld -Wl,-soname,librpdec.so -Wl,-Bsymbolic -Wl,-z,max-page-size=16384 -Wl,--gc-sections -Wl,--exclude-libs,ALL -Wl,--no-undefined -L$L -o /home/claude/app/lib-native/$ABI/librpdec.so rpdec.o libavcodec/libavcodec.a libavutil/libavutil.a $RT -landroid -lc -lm 2>link.txt || { sort -u link.txt | grep -oE "undefined symbol: .*" | sort | uniq -c | head -40; head -5 link.txt; exit 1; }
  llvm-strip --strip-unneeded /home/claude/app/lib-native/$ABI/librpdec.so; ls -la /home/claude/app/lib-native/$ABI/
done
