import json,time,urllib.request,urllib.parse,re
UA="history-video-research/1.0 (educational script)"
def api(**p):
    p["format"]="json"; u="https://en.wikipedia.org/w/api.php?"+urllib.parse.urlencode(p)
    for k in range(4):
        try: return json.load(urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":UA}),timeout=30))
        except Exception as e: time.sleep(5*(k+1)); err=e
    print("ERR",err); return {}
ARTS=["Berlin_Conference","Leopold_II_of_Belgium","Henry_Morton_Stanley","Pierre_Savorgnan_de_Brazza","Brazzaville","Cape_Colony","French_Algeria","Portuguese_Angola","Portuguese_Mozambique","Congo_Free_State","Scramble_for_Africa","Otto_von_Bismarck"]
out={}
for a in ARTS:
    d=api(action="query",titles=a,prop="images",imlimit=60)
    pg=list(d["query"]["pages"].values())[0]; files=[i["title"] for i in pg.get("images",[]) if re.search(r"\.(jpe?g|png)$",i["title"],re.I) and not re.search(r"Flag|Coat|Icon|Logo|Map|map|Commons|Symbol|Wiki|svg|Question|Edit|Portal|Ambox|Padlock",i["title"])]
    time.sleep(2)
    c=[]
    for k in range(0,len(files),12):
        d=api(action="query",titles="|".join(files[k:k+12]),prop="imageinfo",iiprop="url|size|extmetadata",iiurlwidth=800,iiextmetadatafilter="LicenseShortName|Artist|DateTimeOriginal")
        for p in (d.get("query",{}).get("pages",{}) or {}).values():
            if "imageinfo" not in p: continue
            i=p["imageinfo"][0]; m=i["extmetadata"]
            c.append(dict(title=p["title"],w=i["width"],h=i["height"],lic=m.get("LicenseShortName",{}).get("value"),date=re.sub("<.*?>","",m.get("DateTimeOriginal",{}).get("value",""))[:50],artist=re.sub("<.*?>","",m.get("Artist",{}).get("value",""))[:60],thumb=i.get("thumburl"),page=i["descriptionurl"]))
        time.sleep(2)
    out[a]=c; print("==",a,len(c))
    for x in c: print("  ",x["title"][5:70],x["w"],x["h"],x["lic"],"|",x["date"][:25])
json.dump(out,open("wcands.json","w"),indent=1)
