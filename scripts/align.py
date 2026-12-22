import re,json,subprocess,math
S="""మీ ఇంట్లో కుళాయి తిప్పగానే నీళ్లు ఎలా వస్తున్నాయో ఎప్పుడైనా ఆలోచించారా?
అక్కడ ఏ మోటార్ తిరగడం లేదు!
మరి నీళ్లను నెట్టేది ఎవరు?
సమాధానం మీ తలపైనే ఉంది... ఓవర్‌హెడ్ ట్యాంక్!
ముందుగా మోటార్ నీటిని కింది నుంచి పైన ఉన్న ట్యాంక్‌లోకి ఎక్కిస్తుంది.
ట్యాంక్ నిండాక మోటార్ ఆగిపోతుంది.
ఇప్పుడు అసలు పని గురుత్వాకర్షణది.
భూమి ట్యాంక్‌లోని నీటిని కిందికి లాగుతుంది.
పైన ఉన్న నీటి బరువు, పైపులోని నీటిని ఒత్తిడితో నెడుతుంది.
అందుకే కుళాయి తెరవగానే నీళ్లు బయటకు దూకుతాయి.
ట్యాంక్ ఎంత ఎత్తులో ఉంటే, ఒత్తిడి అంత ఎక్కువ.
అందుకే సాధారణంగా కింది అంతస్తుల్లో నీళ్లు వేగంగా వస్తాయి.
పై అంతస్తు ట్యాంక్‌కు దగ్గరగా ఉంటుంది కాబట్టి అక్కడ ప్రవాహం తక్కువగా ఉంటుంది.
ఇంత సింపుల్ సైన్స్ మీ ఇంటి పైనే పనిచేస్తోందని మీకు తెలుసా?
ఇలాంటి విషయాల కోసం ఛానల్‌ను సబ్‌స్క్రైబ్ చేయండి!""".split("\n")
log=subprocess.run("ffmpeg -i Assests/voice.mp3 -af silencedetect=n=-35dB:d=0.25 -f null -".split(),capture_output=True,text=True).stderr
P=[(float(a),float(b)) for a,b in zip(re.findall(r"silence_start: ([\d.]+)",log),re.findall(r"silence_end: ([\d.]+)",log))]
end=float(subprocess.run("ffprobe -v error -show_entries format=duration -of csv=p=0 Assests/voice.mp3".split(),capture_output=True,text=True).stdout);w=[len(s) for s in S];r=end/sum(w)
C=[(0,0)]+[p for p in P if p[0]>.5 and p[1]<end-.3]+[(end,end)]
best={(0,0):(0,None)}
for i in range(1,len(S)+1):
  for j in range(1,len(C)):
    o=[(best[i-1,k][0]+math.log(max(C[j][0]-C[k][1],.2)/(w[i-1]*r))**2-.03*(C[j][1]-C[j][0]),k) for k in range(j) if (i-1,k) in best]
    if o:best[i,j]=min(o)
j=len(C)-1;out=[]
for i in range(len(S),0,-1):
  k=best[i,j][1];out.insert(0,{"t0":C[k][1],"t1":C[j][0],"text":S[i-1]});j=k
json.dump(out,open("Assests/timing.json","w"),ensure_ascii=False,indent=1)
for i,s in enumerate(out):print(i+1,s["t0"],s["t1"],round((s["t1"]-s["t0"])/(w[i]*r),2),end="; ")

# Word times: each sentence is split at its own short pauses, then words share each span by length.
Q=subprocess.run("ffmpeg -i Assests/voice.mp3 -af silencedetect=n=-32dB:d=0.09 -f null -".split(),capture_output=True,text=True).stderr
Q=[(float(a),float(b)) for a,b in zip(re.findall(r"silence_start: ([\d.]+)",Q),re.findall(r"silence_end: ([\d.]+)",Q))]
for s in out:
    words=s["text"].split();lens=[len(x) for x in words]
    gaps=[(a,b) for a,b in Q if a>s["t0"]+.15 and b<s["t1"]-.15]
    spans=[];x=s["t0"]
    for a,b in gaps:spans.append((x,a));x=b
    spans.append((x,s["t1"]))
    voiced=sum(b-a for a,b in spans)
    def at(v):                      # position in voiced time -> real time
        for a,b in spans:
            if v<=b-a+1e-6:return a+v
            v-=b-a
        return s["t1"]
    acc=0;W=[]
    for x,n in zip(words,lens):
        t0=at(voiced*acc/sum(lens));acc+=n;t1=at(voiced*acc/sum(lens))
        W.append([round(t0,3),round(t1,3),x])
    s["words"]=W
json.dump(out,open("Assests/timing.json","w"),ensure_ascii=False,indent=1)

def stamp(t):
    ms=int(round(t*1000));return f"{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}"
srt=[]
for s in out:
    W=s["words"];i=0
    while i<len(W):
        n=3 if len(W)-i not in (2,4) else 2
        c=W[i:i+n];i+=n
        srt.append(f"{len(srt)+1}\n{stamp(c[0][0])} --> {stamp(c[-1][1])}\n{' '.join(w[2] for w in c)}\n")
open("captions.srt","w",encoding="utf-8").write("\n".join(srt))
