while kill -0 1406
1409 2>/dev/null; do sleep 15; done
E=/root/w/esr/realesrgan-ncnn-vulkan; M=/root/w/esr/models
for d in obj cut ten; do $E -i in/$d -o out/$d -n realesr-animevideov3 -s 2 -m $M -f png > cola-$d.log 2>&1; echo done $d >> cola.log; done
$E -i in/web -o out/web -n realesr-animevideov3 -s 3 -m $M -f png > cola-web.log 2>&1; echo done web >> cola.log
