import base64,sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for s in ('nanda-devi','kamet','kangchenjunga','trisul-i','satopanth','nun','panchchuli-ii','chaukhamba-i'):
        c=b.new_page(viewport={'width':1100,'height':700},reduced_motion='reduce');c.goto(f'http://localhost:8099/mountains-of-india/peak/{s}/');c.wait_for_timeout(9000)
        d=base64.b64encode(c.screenshot(type='jpeg',quality=55)).decode();print('SHOT',s)
        for i in range(0,len(d),4000): print('B64',s,d[i:i+4000])
        c.close()
