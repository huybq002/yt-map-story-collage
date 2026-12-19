import json,os,urllib.parse
from PIL import Image
R="/home/user/claude-video/map-story-collage/remotion/public"
cred=json.load(open(f"{R}/research/credits.json"))
have={c['key'] for c in cred}
S=[("bismarck","dl/Bundesarchiv_Bild_146-2005-0057,_Otto_von_Bismarck_(cropped).jpg","Bismarck, photo 1890 (Bundesarchiv, cropped)","Public domain","1890-08-31","Bundesarchiv Bild 146-2005-0057, Otto von Bismarck (cropped).jpg"),
("menelik","dl/Menelik_II_in_coronation_garb,_Emperor_of_Ethiopia.jpg.jpg","Menelik II, Emperor of Ethiopia (photo, c. 1900)","Public domain","late 19th/early 20th c.","Menelik II in coronation garb, Emperor of Ethiopia.jpg"),
("punch","dl/Punch_congo_rubber_cartoon.jpg.jpg","Punch cartoon on Congo rubber, 1906","Public domain","1906","Punch congo rubber cartoon.jpg"),
("marchand","dl/Jean-Baptiste_Marchand_-_1904-02-01_-_Thoissey.png.png","Capt. Marchand, photo 1904 (six years after Fashoda)","Public domain","1904-02-01","Jean-Baptiste Marchand - 1904-02-01 - Thoissey.png")]
ph=json.load(open(f"{R}/photos.json"))
for key,loc,cap,lic,date,f in S:
    if not os.path.exists(loc) or key in have: continue
    Image.open(loc).convert("RGB").save(f"{R}/research/{key}.jpg",quality=90)
    im=Image.open(f"{R}/research/{key}.jpg"); ph[key]=dict(cap=cap,w=im.size[0],h=im.size[1])
    cred.append(dict(key=key,caption=cap,commons_file=f,page="https://commons.wikimedia.org/wiki/File:"+urllib.parse.quote(f.replace(" ","_")),license=lic,date=date,artist="see Commons file page (verify before publishing)"))
    print("added",key)
json.dump(ph,open(f"{R}/photos.json","w"),ensure_ascii=False); json.dump(cred,open(f"{R}/research/credits.json","w"),indent=1,ensure_ascii=False)
