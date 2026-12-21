"""Make original instrumental edits from the studio's VCSL recordings."""
from functools import lru_cache
from pathlib import Path
import argparse
import math
import re
import subprocess
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
import soundfile as sf

root = Path(__file__).resolve().parents[2] / 'motion/sounds'
sr = 48000
p = argparse.ArgumentParser()
p.add_argument('output', type=Path)
p.add_argument('--length', type=int, choices=(7,8,10,12), default=8)
args = p.parse_args()
args.output.mkdir(exist_ok=True,parents=True)
length = args.length
beats = {7:11,8:12,10:15,12:18}[length]
beat = length / beats
end = beats - 2
rng = np.random.default_rng(1457)
count = sr * length
tracks = {key:np.zeros((count,2)) for key in ['Keys','Bass','Drums','Accents','Ending']}

def filt(x,hz,mode='lowpass'):
    return sosfilt(butter(2,hz,mode,fs=sr,output='sos'),x)

@lru_cache(None)
def sample(name, note=None, rate=1.):
    path = root / (name+'.mp3')
    if note is not None:
        path = min((root/name).glob('*.mp3'),key=lambda f:abs(int(f.stem)-note))
        rate *= 2**((note-int(path.stem))/12)
    x,hz = sf.read(path)
    x = np.interp(np.arange(0,len(x)-1,hz*rate/sr),np.arange(len(x)),x)
    return x/np.max(np.abs(x))

def put(part, b, x, g, dur, pan=0., release=.04):
    i = round(b*beat*sr)
    n = min(len(x),count-i,int(dur*sr))
    if n <= 0:
        return
    t = np.arange(n)/sr
    env = np.clip(t/.001,0,1)*np.minimum(1,(n/sr-t)/release)**1.5
    y = x[:n]*env*g
    tracks['Ending' if b >= end else part][max(i,0):i+n] += y[max(0,-i):,None] * np.sqrt([1-pan,1+pan])

def chord(b,notes,dur,g):
    for j,n in enumerate(notes):
        x = sample('epiano',n)
        put('Keys', b+.012*j, filt(x,1750),g*.59*(1-.04*j),dur*beat,(j-2)*.16,.21)
        put('Keys', b+.012*j+.009, filt(sample('piano',n),2800),g*.126,dur*beat,(2-j)*.14,.3)

def bass(b,n,dur,g):
    x = sample('upright',n)
    t = np.arange(len(x))/sr
    phase = 2*np.pi*440*2**((n-69)/12)*t
    body = (.74*np.sin(phase) + .23*np.sin(2*phase)+.11*np.sin(3*phase))
    body *= (1-np.exp(-140*t))*np.exp(-1.85*t)
    put('Bass',b,x*.56+body*.84,g,dur*beat,0,.075)

def kick(b,g):
    t=np.arange(sr//2)/sr
    body=np.sin(2*np.pi*(53*t+2.65*(1-np.exp(-39*t))))*np.exp(-12*t)
    put('Drums',b,body,g,.36)
    put('Drums',b,filt(sample('cajon',rate=.84),2100),g*.53,.14)
    put('Drums',b,filt(sample('bass_drum',rate=1.13),310),g*.47,.19)

def accent(b,n,g,pan):
    x = filt(sample('vibes',n),4500)
    put('Accents',b,x,g*.8,1.05,pan,.28)
    put('Accents',b+.006,sample('piano',n),g*.31,.76,-pan,.18)
    put('Accents',b+.75,x,g*.245,.63,-pan,.22)

# F# minor, descending through D and C# before the turn back to the tonic.
fs = (52,57,61,68)
dm = (50,57,61,64,66)
cs = (53,59,62,68)
for b,ns,d,g in [(0,fs,2.1,.225),(2.28,fs,.5,.135),(3,dm,1.6,.224),
                  (4.55,(57,61,64,66),.45,.13),(5,cs,1.86,.21),
                  (7,fs,1.35,.234),(8.55,(52,57,61,66),.6,.148)]:
    if b < end: chord(b,ns,d,g)
for b,n,d in [(0,30,1.42),(1.55,37,.36),(2.29,40,.52),(3,38,1.22),
              (4.56,33,.37),(5,37,1.1),(6.28,32,.38),(6.76,29,.22),
              (7,30,1.26),(8.55,37,.32),(9.26,40,.38)]:
    if b < end: bass(b,n,d,.36)
for b,n,g,pan in [(.52,73,.078,.15),(.8,76,.119,-.19),(1.55,80,.105,.11),
                   (2.3,76,.103,.22),(3,73,.142,-.2),(4.57,69,.12,.1),
                   (5,68,.155,-.05),(6.31,71,.084,.25),(6.56,74,.128,.08),
                   (7,73,.141,-.19),(8.5,68,.119,.26),(9.31,69,.134,-.12)]:
    if b < end: accent(b,n,g,pan)
for b in range(10,end,3):
    chord(b,dm,1.3,.185)
    bass(b,38,1.2,.31)
    accent(b+.28,73,.123,.17)
    if b+1.5 < end:
        chord(b+1.5,cs,1.3,.205)
        bass(b+1.5,37,1.12,.29)
        accent(b+1.55,71,.126,-.18)
for b in [0,1.55,2.28,3,4.55,5,6.28,7,8.56,9.29,10,11.55,13,14.55]:
    if b < end: kick(b,.51 if b%1==0 else .361)
for b in range(end):
    if b%2==1:
        put('Drums',b+.021,sample('rim',rate=.805),.128,.15,-.065)
        put('Drums',b+.005,filt(sample('clap2',rate=.945),9600),.245,.19,.14)
        put('Drums',b+.011,sample('snare',rate=.81),.209,.15,-.13)
    if b != 6:
        for j,at in enumerate([.0,.293,.532,.795]):
            g = [.061,.034,.097,.059][j]*rng.uniform(.75,1.22)
            put('Drums',b+at-.041,sample('shaker_up' if j%2 else 'shaker',rate=1.06),g,.143,.21*(-1)**j)
        put('Drums',b+.543,sample('hat',rate=.91),.092,.103,-.3)
for b in [3,5,7,end]:
    x = filt(sample('cym_swell'),4500,'highpass')
    put('Accents',b-.65,x[int(sr*1.102):],.073,.61,.21,.19)
    put('Accents',b, sample('cajon_slap',rate=1.6),.065,.082,-.15)
chord(end,(52,57,61,66,68),1.95,.225)
bass(end,30,1.69,.33)
accent(end,73,.141,.14)
accent(end+.3,78,.106,-.18)
kick(end,.49)
put('Ending',end,sample('ride_bell',rate=.74),.091,1.15,.28,.63)

# One shared short room. Print the same master envelope into every stem.
for ch in range(2):
    t = np.arange(sr)/sr
    impulse = filt(rng.normal(size=sr),5700)*np.exp(-7*t)
    impulse[:int(sr*(.013+.008*ch))]=0
    impulse /= np.linalg.norm(impulse)
    for name,amount in [('Keys',.28),('Accents',.43),('Drums',.063),('Ending',.14)]:
        a = tracks[name][:,ch]
        a += fftconvolve(a,impulse)[:len(a)]*amount
for a in tracks.values():
    a[-9600:] *= np.linspace(1,0,9600)[:,None]**2
    for ch in range(2):
        a[:,ch] = filt(a[:,ch],29,'highpass')
mix = sum(tracks.values())
drive = 1.145
gain = np.tanh(mix*drive)/(1e-12+mix)
pre = mix*gain
probe = subprocess.run(['ffmpeg','-hide_banner','-f','f32le','-ar',str(sr),'-ac','2','-i','pipe:',
    '-af','ebur128=peak=true','-f','null','-'],input=pre.astype('float32').tobytes(),capture_output=True,check=True)
lufs = float(re.findall(r'I:\s+(-?[\d.]+) LUFS',probe.stderr.decode())[-1])
gain *= min(10**((-15.95-lufs)/20), .835/np.max(abs(pre)))
for name,x in {**tracks,'After Hours':mix}.items():
    sf.write(args.output / (name+'.wav'),x*gain,sr,subtype='PCM_24')
