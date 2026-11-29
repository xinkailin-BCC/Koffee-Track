#!/usr/bin/env python3
"""Exercise signed v1 -> v1.1 -> v1.2 updates without touching a user's device."""
import os, re, subprocess, sys, time, xml.etree.ElementTree as ET
P='app.koffeetrack.mobile'; OUT='/tmp/koffee-upgrade';os.makedirs(OUT,exist_ok=True)
def adb(*args):return subprocess.check_output(['adb',*map(str,args)],stderr=subprocess.STDOUT).decode('utf8','replace')
def dump(label):
 for attempt in range(4):
  try:
   adb('shell','uiautomator','dump','/sdcard/koffee.xml'); xml=adb('exec-out','cat','/sdcard/koffee.xml'); root=ET.fromstring(xml)
   open(f'{OUT}/{label}.xml','w').write(xml)
   with open(f'{OUT}/{label}.png','wb') as f: subprocess.run(['adb','exec-out','screencap','-p'],stdout=f,check=True)
   return root
  except Exception:
   if attempt==3:raise
   time.sleep(2)
def visible_nodes(root):
 for n in root.iter('node'):
  t=n.attrib.get('text',''); desc=n.attrib.get('content-desc','');cl=n.attrib.get('class','');b=n.attrib.get('bounds','')
  if t or desc or cl.endswith('EditText'): print('UI:',repr(t),repr(desc),cl,b,flush=True)
def tap(node):
 m=re.match(r'\[(\d+),(\d+)\]\[(\d+),(\d+)\]',node.attrib.get('bounds',''))
 if not m:raise RuntimeError('Node has no visible bounds: '+str(node.attrib))
 x1,y1,x2,y2=map(int,m.groups());
 if x2<=x1 or y2<=y1:raise RuntimeError('Node outside screen: '+str(node.attrib))
 adb('shell','input','tap',(x1+x2)//2,(y1+y2)//2);time.sleep(1)
def find_text(root,text):
 return next((n for n in root.iter('node') if n.attrib.get('text')==text or n.attrib.get('content-desc')==text),None)
def main():
 adb('shell','pm','disable-user','--user','0','com.google.android.apps.nexuslauncher')
 print(adb('install','-r','downloads/KoffeeTrack-v1.0.0.apk'))
 print(adb('shell','am','start','-W','-n',P+'/.MainActivity'));time.sleep(12)
 node=None
 for attempt in range(6):
  root=dump('01-v1-home');node=find_text(root,'Add coffee')
  if node is not None:break
  time.sleep(3)
 if node is None:visible_nodes(root);raise RuntimeError('Cannot find add coffee on v1')
 tap(node);time.sleep(2);root=dump('02-v1-form');visible_nodes(root)
 for index,value in enumerate(['LegacyBeans','Yemen','OldRoaster']):
  inputs=[]
  for attempt in range(4):
   root=dump('03-field-'+str(index));inputs=[n for n in root.iter('node') if n.attrib.get('class','').endswith('EditText') and n.attrib.get('bounds')!='[0,0][0,0]']
   if len(inputs)>=3:break
   time.sleep(2)
  if len(inputs)<3:visible_nodes(root);raise RuntimeError('Expected three visible text fields, found '+str(len(inputs)))
  tap(inputs[index]);adb('shell','input','text',value);time.sleep(.5);adb('shell','input','keyevent','4');time.sleep(.5)
 for attempt in range(8):
  root=dump('04-seek-save-'+str(attempt));node=find_text(root,'Save coffee')
  if node is not None and not node.attrib.get('bounds','').endswith('[0,0]'):
   try:tap(node);break
   except RuntimeError:pass
  adb('shell','input','swipe','160','540','160','180','450');time.sleep(.5)
 else:raise RuntimeError('Could not locate Save coffee')
 time.sleep(3);root=dump('05-v1-saved');visible_nodes(root)
 if not any('LegacyBeans' in (n.attrib.get('text','')+n.attrib.get('content-desc','')) for n in root.iter('node')):raise RuntimeError('v1 did not save coffee')
 print(adb('install','-r','downloads/KoffeeTrack-v1.1.0.apk'));adb('shell','am','force-stop',P)
 print(adb('shell','am','start','-W','-n',P+'/.MainActivity'));time.sleep(12)
 found=False
 for attempt in range(6):
  root=dump('06-v2-after-update');found=any('LegacyBeans' in (n.attrib.get('text','')+n.attrib.get('content-desc','')) for n in root.iter('node'))
  if found:break
  time.sleep(3)
 visible_nodes(root)
 if not found:raise RuntimeError('Coffee missing after upgrade')
 node=find_text(root,'Coffee map')
 if node is None:raise RuntimeError('Map shortcut missing after upgrade')
 tap(node);time.sleep(3);found=False
 for attempt in range(5):
  root=dump('07-v2-map');found=any('Yemen' in (n.attrib.get('text','')+n.attrib.get('content-desc','')) for n in root.iter('node'))
  if found:break
  time.sleep(3)
 visible_nodes(root)
 if not found:raise RuntimeError('Legacy origin missing from map')
 print(adb('install','-r','downloads/KoffeeTrack-v1.2.0.apk'));adb('shell','am','force-stop',P)
 print(adb('shell','am','start','-W','-n',P+'/.MainActivity'));time.sleep(12)
 found=False
 for attempt in range(6):
  root=dump('08-v3-after-update');found=any('LegacyBeans' in (n.attrib.get('text','')+n.attrib.get('content-desc','')) for n in root.iter('node'))
  if found:break
  time.sleep(3)
 if not found:visible_nodes(root);raise RuntimeError('Coffee missing after v1.2 upgrade')
 node=find_text(root,'Guide')
 if node is None:visible_nodes(root);raise RuntimeError('Guide button missing after v1.2 upgrade')
 tap(node);time.sleep(3);found=False
 for attempt in range(5):
  root=dump('09-v3-guide');found=any('Coffee origins' in (n.attrib.get('text','')+n.attrib.get('content-desc','')) for n in root.iter('node'))
  if found:break
  time.sleep(3)
 if not found:visible_nodes(root);raise RuntimeError('Origins guide did not open on Android')
 print('PASS: signed v1 to v1.1 to v1.2 upgrade retained the saved coffee and opened the guide')
try:main()
except Exception as e:
 print('FAIL:',e,flush=True)
 try:
  root=dump('failure');visible_nodes(root)
  with open(OUT+'/logcat.txt','w') as f:f.write(adb('logcat','-d','-t','2500'))
 except Exception as capture:print('Could not capture diagnostics:',capture,flush=True)
 sys.exit(1)
