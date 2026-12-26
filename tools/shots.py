import base64,json,pathlib
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for f in sorted(pathlib.Path('public/terrain').glob('*/terrain.json')):
        s=f.parent.name;c=b.new_page(viewport={'width':1200,'height':750},reduced_motion='reduce')
        c.on('response',lambda r:print('BAD',r.status,r.url[-70:]) if r.status>399 else None);c.on('pageerror',lambda e:print('PAGEERR',s,str(e)[:200]))
        c.goto(f'http://localhost:8099/mountains-of-india/peak/{s}/')
        if s in('nun','kamet'): # contours and a long drag to the edge
            c.wait_for_timeout(7000);c.get_by_role('button',name='Contours').click();c.mouse.move(600,300)
            for _ in range(5): c.mouse.down();c.mouse.move(150,300,steps=6);c.mouse.up();c.mouse.move(600,300)
            c.wait_for_timeout(5000);d=base64.b64encode(c.screenshot(type='jpeg',quality=50)).decode()
            for i in range(0,len(d),4000): print('B64','edge-'+s,d[i:i+4000])
            c.reload()
        c.add_style_tag(content='.lines,.bar,.top,.title,.hint,.maplibregl-control-container,.peak::after{display:none!important}.peak{height:750px!important}')
        c.wait_for_timeout(8000);d=base64.b64encode(c.screenshot(type='jpeg',quality=72)).decode()
        for i in range(0,len(d),4000): print('B64',s,d[i:i+4000])
        c.close()
