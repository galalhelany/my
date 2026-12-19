// Aim in the artwork's pixel coordinates. Span is the visible horizontal
// field of view, independent of CSS pixels and display density.
export function camera(stage,timeline,home,ease) {
  const {world,svg,width}=stage;
  const focus=([x,y,span,yaw=0,pitch=0])=>({x,y,zoom:+Math.log(width/span).toFixed(6),yaw,pitch});
  const lens=focus(home);
  let move='',angle='';
  function frame(at,duration,point,curve=ease) {
    timeline.to(lens,{...focus(point),duration,ease:curve},at);
  }
  function paint() {
    const {x,y,zoom,yaw,pitch}=lens;
    const transform='scale('+Math.exp(zoom)+') translate('+(-x)+' '+(-y)+')';
    const projection='perspective(310cqw) rotateY('+yaw+'deg) rotateX('+pitch+'deg)';
    if(move!==transform) world.setAttribute('transform',move=transform);
    if(angle!==projection) svg.style.transform=angle=projection;
  }
  return {frame,paint,home:(at,duration)=>frame(at,duration,home)};
}

// One projection for several physical devices. A mark gives the screen's
// upper-left corner and scale in world units. Shots use local display pixels.
export function deviceCamera(stage, timeline, home, ease) {
  const lens = camera(stage,timeline,home,ease);
  const tracks = [];
  function device(node, mark) {
    const state = {...mark};
    let previous;
    tracks.push(() => {
      const matrix = 'translate('+state.x+' '+state.y+') scale('+state.k+')';
      if (previous !== matrix) node.setAttribute('transform',previous=matrix);
    });
    return {
      move(at,duration,destination) {
        timeline.to(state,{...destination,duration,ease},at);
      },
      frame(at,duration,[x,y,span,yaw,pitch],destination=mark) {
        const {x:left,y:top,k} = destination;
        lens.frame(at,duration,[left+k*x,top+k*y,k*span,yaw,pitch]);
      }
    };
  }
  return {...lens,device,paint() {
    for (const update of tracks) update();
    lens.paint();
  }};
}
