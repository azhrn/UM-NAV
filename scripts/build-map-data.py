"""Build translated map labels and room hit areas without editing source SVGs.
Requires Python with PyMuPDF, numpy, scipy, contourpy. Run from repo root.
"""
from pathlib import Path
import xml.etree.ElementTree as ET
import json
from collections import Counter
import fitz
import numpy as np
from scipy.ndimage import label, binary_dilation
import contourpy

files={'a-ground':'BlockA_ground','a-floor1':'BlockA_floor1','a-floor2':'BlockA_floor2','b-ground':'BlockB_ground','b1':'BlockB_floor1','b-floor2':'BlockB_floor2'}
labels={f:[] for f in files}
for line in Path('scripts/map-labels.tsv').read_text().splitlines():
    if not line or line.startswith('#'): continue
    f,id,x,y,w,en,ms=line.split('|')
    labels[f].append(dict(id=None if id=='-' else id,x=float(x),y=float(y),w=float(w),en=en,ms=ms))
ET.register_namespace('','http://www.w3.org/2000/svg')
for floor, filename in files.items():
    root=ET.parse(f'site/maps/{filename}.svg').getroot()
    # Figma exports the text as filled vector glyphs. Remove only those glyphs.
    for child in list(root):
        if child.get('stroke') is None and child.get('fill') in ('white','#CFE0FF'):
            root.remove(child)
    dest=Path(f'site/maps/{filename}.geometry.svg')
    ET.ElementTree(root).write(dest,encoding='unicode')
    doc=fitz.open(str(dest));pix=doc[0].get_pixmap(alpha=True)
    rgba=np.frombuffer(pix.samples,dtype=np.uint8).reshape(pix.height,pix.width,4)
    walls=binary_dilation(rgba[:,:,3]>90,iterations=1)
    regions,count=label(~walls)
    sizes=np.bincount(regions.ravel())
    border=set(np.concatenate((regions[0],regions[-1],regions[:,0],regions[:,-1])))
    def region_for(item):
        x,y=int(item['x']),int(item['y'])
        region=regions[y,x]
        if not region:
            # nearest enclosed free pixel, small tolerance
            for d in (2,4,6):
                patch=regions[max(0,y-d):y+d+1,max(0,x-d):x+d+1]
                c=Counter(int(r) for r in patch.ravel() if r and r not in border)
                if c: return c.most_common(1)[0][0]
        return int(region)
    ids=[region_for(item) for item in labels[floor]]
    counts=Counter(ids)
    full=0
    for item,rid in zip(labels[floor],ids):
        if not item['id']:continue
        if rid and rid not in border and counts[rid]==1 and 45<sizes[rid]<pix.width*pix.height*.35:
            ys,xs=np.where(regions==rid); x0,x1=max(xs.min()-1,0),min(xs.max()+2,pix.width); y0,y1=max(ys.min()-1,0),min(ys.max()+2,pix.height)
            mask=(regions[y0:y1,x0:x1]==rid).astype(float)
            curves=contourpy.contour_generator(z=mask).lines(.5)
            paths=[]
            for pts in curves:
                if len(pts)<4: continue
                # keep changes of direction, omit collinear intermediate points
                clean=[pts[0]]
                for i in range(1,len(pts)-1):
                    a,b,c=pts[i-1],pts[i],pts[i+1]
                    if abs(np.cross(b-a,c-b))>.01:clean.append(b)
                clean.append(pts[-1])
                paths.append('M'+'L'.join(f'{x+x0:g},{y+y0:g}' for x,y in clean)+'Z')
            if paths:
                item['path']=''.join(paths);full+=1
        # Open bridge/exterior labels and colored lift symbols do not form closed free-space components.
        # These rectangles follow their visible bounds; text remains separately clickable.
        explicit = {
          'a1-bridge-to-block-b':'M0,203H176V227H0Z',
          'b2-bridge-to-block-a':'M598,168H708V189H598Z',
          'b1-lif':'M366,438H394V467H366Z',
          'b2-lif':'M322,440H349V467H322Z',
          'a-ground-entrance-lby':'M359,526H492V548H359Z',
          'b1-main':'M507,356H548V369H507Z'
        }
        if item['id'] in explicit:item['path']=explicit[item['id']]
        if 'path' not in item:
            # For open/ambiguous outlines, click the label itself; don't claim adjacent corridor.
            print('label only',floor,item['id'],rid,int(sizes[rid]) if rid else 0,counts[rid])
    print(floor,full,'full room areas;',sum(1 for l in labels[floor] if l['id']),'selectable labels')
Path('site/map-data.js').write_text('// Generated from the approved SVG outlines and bilingual label inventory.\nconst mapLabels = '+json.dumps(labels,ensure_ascii=False,separators=(',',':'))+';\n'+'''
// Preserve all existing checkpoint IDs. Additional labeled rooms are searchable
// and selectable for orientation but are not automatically added to the route graph.
for (const [floorId, labels] of Object.entries(mapLabels)) {
  for (const label of labels) {
    if (!label.id) continue;
    let place = places.find(p => p.id === label.id);
    if (!place) {
      place = {id: label.id, floor: floorId, code: '', name: label.ms};
      places.push(place);
    }
    place.aliases = [...new Set([...(place.aliases || []), place.name, label.en, label.ms])];
    Object.assign(place, {floor: floorId, x: label.id === 'b1-main' ? 527.7 : label.x, y: label.id === 'b1-main' ? 362.4 : label.y, en: label.en, ms: label.ms});
  }
}
''')
