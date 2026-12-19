// Display coordinates are native design units. The aperture is the only clip
// applied to the supplied art. Mount one instance per isolated shadow root.
export const displaySize = { width:1920, height:1228 };
export function macbook(root, content, compact=false, fit=false) {
  const width=compact ? 1281 : 1487, height=compact ? 1200 : 1108;
  const make=(tag,attrs,children='')=> {
    const node=document.createElementNS('http://www.w3.org/2000/svg',tag);
    for(const [key,value] of Object.entries(attrs)) node.setAttribute(key,value);
    if(children)node.innerHTML=children;
    return node;
  };
  const studio=document.createElement('div');
  studio.style.cssText=`position:absolute;inset:0;overflow:hidden;isolation:isolate;container-type:inline-size;
    background:
     radial-gradient(ellipse 66% 20% at 52% 102%,#f0ece051,transparent 95%),
     linear-gradient(180deg,#0b272838 0%,transparent 38%,#e0e0d020 65%,#f5f1e68c 86%,#a6b1a664 100%),
     linear-gradient(122deg,#4f6b6d 0%,#90a5a2 22%,#c9d1c9 52%,#e7e5d9 68%,#a8b8b2 97%)`;
  // Overscan keeps the corners of the projection outside the stage at all angles.
  const svg=make('svg',{viewBox:[-width*.6,-height*.6,width*1.2,height*1.2].join(' '),
    'aria-hidden':'true','data-layout':compact?'compact':'wide',preserveAspectRatio:'none'});
  svg.style.cssText='position:absolute;display:block;left:-10%;top:-10%;width:120%;height:120%;transform-origin:50% 50%';
  const world=make('g',{},`
    <defs>
      <linearGradient id="alloy" x2="1" y2=".13">
        <stop stop-color="#6c7071"/><stop offset=".018" stop-color="#e4e6e5"/><stop offset=".36" stop-color="#a1a7aa"/>
        <stop offset=".67" stop-color="#f0f0eb"/><stop offset=".977" stop-color="#a7a9ac"/><stop offset="1" stop-color="#656566"/>
      </linearGradient>
      <linearGradient id="bezel" x2=".28" y2="1">
        <stop stop-color="#202123"/><stop offset=".16" stop-color="#0a0a0c"/><stop offset="1" stop-color="#07080a"/>
      </linearGradient>
      <linearGradient id="hinge" x2="0" y2="1">
        <stop stop-color="#0f1011"/><stop offset=".26" stop-color="#252629"/><stop offset=".79" stop-color="#111214"/><stop offset="1" stop-color="#393b3e"/>
      </linearGradient>
      <linearGradient id="lip">
        <stop stop-color="#292e32"/><stop offset=".002" stop-color="#757b80"/><stop offset=".006" stop-color="#eff1f2"/>
        <stop offset=".011" stop-color="#b3b8bd"/><stop offset=".02" stop-color="#676e74"/><stop offset=".038" stop-color="#a9afb4"/>
        <stop offset=".08" stop-color="#babfc3"/><stop offset=".32" stop-color="#b3b6b9"/><stop offset=".66" stop-color="#cfd2d3"/>
        <stop offset=".945" stop-color="#b6b9bc"/><stop offset=".977" stop-color="#71777b"/><stop offset=".989" stop-color="#b5b9bb"/>
        <stop offset=".994" stop-color="#fafafa"/><stop offset=".999" stop-color="#57595d"/><stop offset="1" stop-color="#262829"/>
      </linearGradient>
      <linearGradient id="recess">
        <stop stop-color="#56595d"/><stop offset=".015" stop-color="#75777b"/><stop offset=".09" stop-color="#a9aaaf"/>
        <stop offset=".89" stop-color="#b8babc"/><stop offset=".985" stop-color="#666a6e"/><stop offset="1" stop-color="#43494c"/>
      </linearGradient>
      <linearGradient id="round" x2="0" y2="1">
        <stop stop-color="#121313" stop-opacity=".04"/><stop offset=".38" stop-color="#07090a" stop-opacity=".29"/>
        <stop offset=".86" stop-color="#0a0b0c" stop-opacity=".8"/><stop offset="1" stop-color="#0b0b0c" stop-opacity=".92"/>
      </linearGradient>
      <radialGradient id="shade"><stop stop-color="#0a191a" stop-opacity=".66"/><stop offset=".67" stop-color="#112120" stop-opacity=".24"/><stop offset="1" stop-color="#1b2b29" stop-opacity="0"/></radialGradient>
      <radialGradient id="lens"><stop stop-color="#000"/><stop offset=".53" stop-color="#171f2f"/><stop offset=".8" stop-color="#142539"/><stop offset="1" stop-color="#07090a"/></radialGradient>
      <clipPath id="aperture"><path d="M0 26Q0 0 26 0H1894Q1920 0 1920 26V1228H0Z"/></clipPath>
    </defs>
    <ellipse cx="955" cy="1346" rx="1310" ry="81" fill="url(#shade)" opacity=".42"/>
    <ellipse cx="960" cy="1340" rx="1165" ry="29" fill="url(#shade)"/>
    <ellipse cx="960" cy="1339" rx="1140" ry="12" fill="url(#shade)"/>
    <path d="M-112 1332h104v8q0 4-5 4h-94q-5 0-5-4zM1928 1332h104v8q0 4-5 4h-94q-5 0-5-4z" fill="#252626"/>
    <rect x="-40" y="-40" width="2000" height="1337" rx="61" fill="url(#alloy)" stroke="#434547" stroke-width="2.4"/>
    <rect x="-36.5" y="-36.5" width="1993" height="1330" rx="58" fill="#101214" stroke="#d8d9d9" stroke-width="1.6"/>
    <rect x="-32" y="-32" width="1984" height="1316" rx="54" fill="url(#bezel)" stroke="#303235" stroke-width="2"/>
    <g clip-path="url(#aperture)" id="screen"><rect width="1920" height="1228" fill="white"/></g>
    <path d="M844 -2h232q-8 0-8 9v17q0 13-13 13H865q-13 0-13-13V7q0-9-8-9z" fill="#0b0b0d"/>
    <circle cx="960" cy="11.5" r="10.5" fill="#010203" stroke="#232325" stroke-width="1.2"/>
    <circle cx="960" cy="11.5" r="6.8" fill="url(#lens)"/><circle cx="962.1" cy="9.4" r="1.7" fill="#6480a2" opacity=".8"/>
    <path d="M-19 1271H1939V1296H-19Z" fill="url(#hinge)"/>
    <path d="M-201 1291Q-201 1287-196 1287H2116Q2121 1287 2121 1291V1311Q2121 1325 2100 1332Q2081 1338 2046 1338H-126Q-161 1338-180 1332Q-201 1325-201 1311Z" fill="url(#lip)" stroke="#6b6e70" stroke-width="1.25"/>
    <path d="M-199 1289H2119" stroke="#f4f4f3" stroke-width="2.1"/>
    <path d="M763 1288H1157Q1154 1309 1136 1309H784Q766 1309 763 1288Z" fill="url(#recess)"/>
    <path d="M763 1289Q765 1310 784 1310H1136Q1155 1310 1157 1289" stroke="#e7e9e9" stroke-width="1.3" fill="none"/>
    <path d="M-201 1309H2121V1311Q2121 1325 2100 1332Q2081 1338 2046 1338H-126Q-161 1338-180 1332Q-201 1325-201 1311Z" fill="url(#round)"/>
  `);
  content.setAttribute('width',displaySize.width);
  content.setAttribute('height',displaySize.height);
  world.querySelector('#screen').append(content);
  svg.append(world);
  studio.append(svg);
  root.append(studio);
  // Keep the projection uniform. In wide cards, extend the view horizontally
  // once the complete-device shot approaches the top and bottom of the stage.
  const resize = fit && new ResizeObserver(([entry]) => {
    const {width: renderedWidth, height: renderedHeight} = entry.contentRect;
    if (!renderedWidth || !renderedHeight) return;
    const ratio = renderedWidth / renderedHeight;
    const viewWidth = Math.max(width, 980 * ratio);
    const viewHeight = viewWidth / ratio;
    svg.setAttribute('viewBox', [-viewWidth*.6, -viewHeight*.6, viewWidth*1.2, viewHeight*1.2].join(' '));
  });
  if (resize) resize.observe(studio);
  return {svg,world,width,height,destroy(){if (resize) resize.disconnect();studio.remove()}};
}
