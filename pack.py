import re,base64,subprocess,os,shutil,zipfile
h=open('out/index.html').read()
i=h.index('<script type="module">')+len('<script type="module">');j=h.rindex('</script>')
g=h[i:j]
a="THREE = await import(THREE_URL);";assert g.count(a)==1
open('site/_pack.js','w').write("import * as THREE_LOCAL from 'three';\n"+g.replace(a,"THREE = THREE_LOCAL;"))
subprocess.run(['npx','esbuild','site/_pack.js','--bundle','--format=iife','--minify','--legal-comments=inline','--outfile=site/_pack.out.js','--log-level=warning'],check=True)
js=open('site/_pack.out.js').read().replace('</script','<\\/script')
F='node_modules/@fontsource/'
css=''.join("@font-face{font-family:'%s';font-weight:%s;src:url(data:font/woff2;base64,%s) format('woff2')}"%(n,w,base64.b64encode(open(F+p,'rb').read()).decode()) for n,w,p in [('Bowlby One',400,'bowlby-one/files/bowlby-one-latin-400-normal.woff2'),('Barlow Condensed',500,'barlow-condensed/files/barlow-condensed-latin-500-normal.woff2'),('Barlow Condensed',700,'barlow-condensed/files/barlow-condensed-latin-700-normal.woff2')])
h=h[:i].replace('<script type="module">','<script>')+js+h[j:]
h,n=re.subn(r'<link rel="stylesheet" href="https://fonts[^>]*>',lambda m:'<style>'+css+'</style>',h);assert n==1
h=re.sub(r'<link[^>]*(preconnect)[^>]*>\n?','',h);h=re.sub(r'<meta name="claude:[^>]*>\n?','',h)
d='pack/Skate Rat';shutil.rmtree('pack',ignore_errors=True);os.makedirs(d)
open(d+'/Skate Rat.html','w').write(h)
open(d+'/README.txt','w',newline='\r\n').write('''SKATE RAT (early prototype)

HOW TO PLAY
1. Unzip this folder first. Don't open the game from inside the zip.
2. Double-click "Skate Rat.html". It opens in your web browser.
   Chrome or Edge on a computer works best. No internet needed.
3. Click "Story" for the open city, "Free Skate" for the storm
   drain, "Locations" for three real places in Cleveland, "Boss" to
   outrun a giant robot cat downhill, "Two players" for split screen,
   "Tutorial" to learn the tricks, or "Customize rat" to dress your
   rat.
4. Pick your rat on the start screen: one skates on a board, the
   other on rollerblades. Same buttons, its own tricks.

CONTROLLER
Connect it before you start, then press any button on it.
To change a button or key, open "Controls" and pick it.
"Reset controls" puts everything back. Start, P and Esc always pause.
8BitDo controllers on Windows: use X mode.

BASICS (controller / keyboard)
Skate               stick / W A S D
Jump                A / Space   (hold to crouch: you gain speed, and the
                    jump gets higher the longer you hold it)
Push, flip,
switch grinds       X / J
Grab; on a rail,
flip the board      B / L
Manual              RT / K      (again for a nose manual)
Ground revert       Y / I
Lip tricks          Y / I at the top edge of the half pipe. Hold a
                    direction to pick one, press again to change it
Ride a wall         jump next to it, then Y / I in the air. Jump again
                    to leap off it, higher than from the ground
Every move          Move list, in the pause menu
Pop Shove-it        A + X / Space + J together   (Heel Click on rollerblades),
                    on the ground or in the air
Rewind              RB / R      (up to 7 seconds)
Record              LB + A / T + Space
Camera zoom         right stick up / down, mouse wheel, - and =
Camera tilt         hold the right stick in and push it up / down
Camera turn         right stick left / right, or drag the mouse
Camera reset        click the right stick / 0
The camera keeps the angle you pick for 30 seconds, or until you crash.
In the air above the half pipe it always goes above and behind the
rat, so you see the landing.
To get off the half pipe onto the upper deck, push forward again just
after you leave the edge.
The full list is on the menu.

Grab three matching gems in one combo and land it to earn a time power.
Hold LB (T on the keyboard) on its own to stop time and pick a power.
Fast Forward (LB + B / F) shoves you forward, even from a standstill.
Your best combo of the session is on screen, under your score.
In Boss, every time sign you pick up is a power right away. The signs
at the bottom of the screen show what is coming: jump, dodge, ramp
or grind.

LOCATIONS
Three places in Cleveland, Ohio, rebuilt for skating from real maps:
Public Square with Key Tower, Ohio City with the West Side Market, and
Wade Oval with the art museum. They are a good third smaller than the
real ones, and there is no clock. Each place has six goals, and five
hidden things to find. The orange dot on the little map is your next
goal. Wires lead up to the roofs: ollie onto the low end.
Water slows you down. The Pause power turns it to ice.

TWO PLAYERS
Click "Two players". Each player presses A on their own controller,
or Space on the keyboard, to join. You need two controllers, or one
controller and the keyboard. Pick a place, then "Skate together" (no
clock) or "2-minute battle" (highest score wins), and press Start.
Each rat has its own score, combo and time powers. Pause and Slow
work on the whole level, so your friend feels them too.
Lost each other? Press Back (N on the keyboard) to jump to the other
rat.

RECORD YOUR TRICKS
Press LB + A (T + Space on the keyboard) to start recording, and the
same again to stop. Anything you rewind is left out, so only the
final take is kept. One recording can be up to 5 minutes long.
"Recordings" on the start screen and in the pause menu shows them all.
Open one to watch it and make a clip. The camera is not fixed, you
set it afterwards:
Tracking     follow, fixed angle, orbit, tripod or free
Angle        behind, side, front, low, high or top, or turn, move
             and zoom it yourself (sticks, or mouse and W A S D)
Cameras      add as many as you like, with a cut or a glide
Speed        full, half or quarter
Length       drag the yellow ends of the timeline, or press
             "Best combo"
"Save clip" keeps the clip in the game. "Save video" makes a video
file with sound that you can share. That takes as long as the clip
is, so keep the window open.

Your best score, your rats, recordings and clips are saved in your own
browser.
''')
open(d+'/LICENSES.txt','w').write('This game includes the following open source software and fonts.\n\n'+'\n\n==========\n\n'.join(n+'\n\n'+open(p).read() for n,p in [('three.js','node_modules/three/LICENSE'),('Bowlby One font',F+'bowlby-one/LICENSE'),('Barlow Condensed font',F+'barlow-condensed/LICENSE')])+'''

==========

Map data

The three Cleveland locations are based on map data from OpenStreetMap
(© OpenStreetMap contributors) and the Overture Maps Foundation, available
under the Open Database License (ODbL): https://www.openstreetmap.org/copyright
and https://docs.overturemaps.org/attribution/. Streets, buildings and water
were simplified, made smaller and changed for skating.
''')
z='pack/Skate-Rat.zip'
with zipfile.ZipFile(z,'w',zipfile.ZIP_DEFLATED) as f:
    for n in sorted(os.listdir(d)): f.write(d+'/'+n,'Skate Rat/'+n)
print(os.path.getsize(z),len(h))
