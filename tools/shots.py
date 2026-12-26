import base64
from playwright.sync_api import sync_playwright
B='http://localhost:8099/mountains-of-india/'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    def go(n,u,w=1200,h=750,wait=14000,act=None,**k):
        c=b.new_context(viewport={'width':w,'height':h},reduced_motion='reduce',**k).new_page();c.on('pageerror',lambda e:print('PAGEERR',n,str(e)[:200]));c.on('response',lambda r:print('BAD',r.status,r.url[-80:]) if r.status>399 else None)
        c.goto(B+u);c.wait_for_timeout(wait)
        if act: act(c)
        d=base64.b64encode(c.screenshot(type='jpeg',quality=62)).decode()
        for i in range(0,len(d),4000): print('B64',n,d[i:i+4000])
        print('AT',n,c.url);c.close()
    def tap(c):
        s=c.locator('.stage').bounding_box();c.mouse.click(s['x']+s['width']*.5,s['y']+s['height']*.62);c.wait_for_timeout(12000)
    m=dict(has_touch=True,is_mobile=True)
    for u in('kamet','mamostong-kangri','kangchenjunga','shivling'): go('m-'+u,f'peak/{u}/',390,800,**m)
    for u in('kamet','kangchenjunga'): go('d-'+u,f'peak/{u}/')
