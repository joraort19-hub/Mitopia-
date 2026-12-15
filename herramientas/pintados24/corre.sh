cd /root/w/pint
for i in $(seq 1 20); do python3 seg.py >> seg.log 2>&1; done
cd /root/w/esp && python3 corta.py > corta.log 2>&1
