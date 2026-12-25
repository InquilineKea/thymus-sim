import pathlib
s=pathlib.Path('src');js='\n'.join((s/f).read_text() for f in ['geom.js','sim.js','render.js','organ.js','units.js','periph.js','ftu.js','ui.js'])
pathlib.Path('thymus-simulator.html').write_text((s/'index.html').read_text().replace('<!--SCRIPTS-->','<script>\n'+js+'\n</script>'))
