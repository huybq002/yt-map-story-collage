import hashlib,urllib.request,urllib.parse,time,sys,os
UA="history-video-research/1.0 (educational script)"
def get(name,w=960):
    n=name.replace(" ","_"); h=hashlib.md5(n.encode()).hexdigest()
    q=urllib.parse.quote(n)
    ext=n.rsplit(".",1)[1].lower()
    for u in [f"https://upload.wikimedia.org/wikipedia/commons/thumb/{h[0]}/{h[:2]}/{q}/{w}px-{q}"+(".jpg" if ext=="png" and False else "")]:
        for k in range(4):
            try:
                d=urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":UA}),timeout=40).read()
                open("dl/"+n[:60].replace("/","_")+(".png" if ext=="png" else ".jpg"),"wb").write(d); return len(d)
            except Exception as e: err=e; time.sleep(5*(k+1))
    return str(err)
for nm in sys.argv[1:]:
    print(nm[:60],get(nm)); time.sleep(25)
