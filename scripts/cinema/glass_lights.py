"""Switch from lens fill to the right-hand silk at the cut to the full body."""
from stage import card, point

def silk_geometry(silk,phone):
    if phone:
        point(silk,(122,-161,80),(0,0,79),-14)
        silk.data.size=.071
        silk.data.size_y=.54
        silk.data.energy=.065

def rig(sc,phone=True):
    # The small optical strip makes a distracting white patch when seen
    # reflected in the handset. Keep both sources for the macro lens only.
    fills=[sc.objects[name].data for name in ('Optical strip','Optical glint')]
    silk=card('Right silk',(102,-161,101),(0,0,83),56,296,.068,(.91,.94,1),-12)
    silk_geometry(silk,phone)
    silk=silk.data
    lamps=[*fills,silk]
    power=[l.energy for l in lamps]
    def set_frame(frame):
        for i,light in enumerate(lamps):
            enabled=frame<112 if i<2 else frame>=112
            light.energy=power[i] if enabled else 0
    for f in (0,47,48,111,112,191):
        set_frame(f)
        for light in lamps:light.keyframe_insert('energy',frame=f+1)
    for light in lamps:
        for curve in light.animation_data.action.fcurves:
            for key in curve.keyframe_points:key.interpolation='CONSTANT'
    return set_frame
